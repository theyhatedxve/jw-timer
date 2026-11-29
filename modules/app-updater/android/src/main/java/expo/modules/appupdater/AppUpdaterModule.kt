package expo.modules.appupdater

import android.content.ClipData
import android.content.Intent
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.SystemClock
import android.provider.Settings
import android.util.Base64
import androidx.core.content.FileProvider
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

class AppUpdateFileProvider : FileProvider()

class AppUpdaterModule : Module() {
  private val gate = Any()
  @Volatile private var cancelled = false
  @Volatile private var running = false
  @Volatile private var transferred = 0L
  @Volatile private var connection: HttpURLConnection? = null
  private var folder: File? = null
  private var generation = 0L
  private var readyHash: String? = null
  private var readyVersion: String? = null

  override fun definition() = ModuleDefinition {
    Name("AppUpdater")

    Function("prepare") {
      synchronized(gate) {
        check(!running) { "Previous download is still stopping" }
        cancelled = false
        generation += 1
        generation.toDouble()
      }
    }
    AsyncFunction("download") { url: String, size: Double, hash: String, version: String, ticket: Double ->
      download(url, size, hash, version, ticket)
    }
    Function("progress") { transferred.toDouble() }
    Function("cancel") { cancel() }
    Function("clear") { cancel() }
    AsyncFunction("install") { install() }
    OnDestroy { cancel() }
  }

  private fun context() = appContext.reactContext
    ?: throw IllegalStateException("App context unavailable")

  private fun directory(): File {
    val directory = File(context().cacheDir, "update-apks")
    check(directory.isDirectory || directory.mkdirs()) { "Update cache unavailable" }
    folder = directory
    return directory
  }

  private fun cancel() {
    synchronized(gate) {
      cancelled = true
      generation += 1
      connection?.disconnect()
      readyHash = null
      readyVersion = null
      val directory = folder ?: appContext.reactContext?.let { File(it.cacheDir, "update-apks") }
      directory?.resolve("update.part")?.delete()
      directory?.resolve("update.apk")?.delete()
    }
  }

  private fun allowed(url: URL, initial: Boolean): Boolean {
    if (url.protocol != "https" || url.userInfo != null || url.port !in listOf(-1, 443)) return false
    if (initial) {
      return url.host == "github.com" &&
        Regex("^/theyhatedxve/jw-timer/releases/download/v?\\d+\\.\\d+\\.\\d+/[A-Za-z0-9._-]+\\.apk$", RegexOption.IGNORE_CASE)
          .matches(url.path) && url.query == null && url.ref == null
    }
    return url.host in setOf("github.com", "release-assets.githubusercontent.com", "objects.githubusercontent.com")
  }

  private fun open(urlText: String): HttpURLConnection {
    var target = URL(urlText)
    check(allowed(target, true)) { "Invalid APK source" }
    for (redirect in 0..5) {
      check(!cancelled) { "Download cancelled" }
      check(allowed(target, false)) { "Untrusted redirect" }
      val request = target.openConnection() as HttpURLConnection
      connection = request
      request.instanceFollowRedirects = false
      request.connectTimeout = 15_000
      request.readTimeout = 15_000
      request.setRequestProperty("Accept-Encoding", "identity")
      val code = request.responseCode
      if (code in listOf(301, 302, 303, 307, 308)) {
        val location = request.getHeaderField("Location") ?: error("Missing redirect")
        target = URL(target, location)
        request.disconnect()
      } else {
        check(code == 200) { "APK request failed" }
        return request
      }
    }
    error("Too many redirects")
  }

  private fun download(url: String, size: Double, hash: String, version: String, ticket: Double): Boolean {
    check(size.isFinite() && size >= 1 && size <= 512L * 1024 * 1024 && size == size.toLong().toDouble()) { "Invalid APK size" }
    check(Regex("^[a-fA-F0-9]{64}$").matches(hash)) { "Missing APK checksum" }
    check(Regex("^\\d+\\.\\d+\\.\\d+$").matches(version)) { "Invalid version" }
    val directory = synchronized(gate) {
      check(!running && !cancelled && ticket == generation.toDouble()) { "Download cancelled or already active" }
      val destination = directory()
      check(destination.usableSpace > size.toLong() + 16L * 1024 * 1024) { "Not enough storage" }
      running = true
      transferred = 0
      readyHash = null
      readyVersion = null
      destination.resolve("update.apk").delete()
      destination.resolve("update.part").delete()
      destination
    }
    val partial = directory.resolve("update.part")
    var completed = false
    try {
      val request = open(url)
      val declaredLength = request.contentLengthLong
      check(declaredLength == -1L || declaredLength == size.toLong()) { "APK size mismatch" }
      val digest = MessageDigest.getInstance("SHA-256")
      val started = SystemClock.elapsedRealtime()
      request.inputStream.use { input ->
        val outputStream = synchronized(gate) {
          check(!cancelled) { "Download cancelled" }
          partial.outputStream()
        }
        outputStream.use { output ->
          val buffer = ByteArray(64 * 1024)
          while (true) {
            check(!cancelled && SystemClock.elapsedRealtime() - started < 10 * 60 * 1000) { "Download interrupted" }
            val count = input.read(buffer)
            if (count == -1) break
            check(transferred + count <= size.toLong()) { "APK exceeds expected size" }
            output.write(buffer, 0, count)
            digest.update(buffer, 0, count)
            transferred += count
          }
        }
      }
      check(transferred == size.toLong()) { "Incomplete APK" }
      check(hex(digest.digest()).equals(hash, ignoreCase = true)) { "APK checksum mismatch" }
      verifyPackage(partial, version)
      synchronized(gate) {
        check(!cancelled) { "Download cancelled" }
        check(partial.renameTo(directory.resolve("update.apk"))) { "Could not save APK" }
        readyHash = hash.lowercase()
        readyVersion = version
        completed = true
      }
      return true
    } finally {
      connection?.disconnect()
      connection = null
      synchronized(gate) {
        running = false
        partial.delete()
        if (!completed) directory.resolve("update.apk").delete()
      }
    }
  }

  private fun hex(bytes: ByteArray) = bytes.joinToString("") { "%02x".format(it.toInt() and 255) }

  @Suppress("DEPRECATION")
  private fun certificates(info: PackageInfo): Set<String> {
    val signatures = if (Build.VERSION.SDK_INT >= 28) {
      info.signingInfo?.apkContentsSigners
    } else info.signatures
    return signatures.orEmpty().map { Base64.encodeToString(it.toByteArray(), Base64.NO_WRAP) }.toSet()
  }

  @Suppress("DEPRECATION")
  private fun verifyPackage(file: File, expectedVersion: String) {
    val context = context()
    val manager = context.packageManager
    val flags = if (Build.VERSION.SDK_INT >= 28) PackageManager.GET_SIGNING_CERTIFICATES else PackageManager.GET_SIGNATURES
    val candidate = manager.getPackageArchiveInfo(file.absolutePath, flags) ?: error("Invalid APK")
    val installed = manager.getPackageInfo(context.packageName, flags)
    check(candidate.packageName == context.packageName && candidate.versionName == expectedVersion) { "Wrong APK" }
    val nextCode = if (Build.VERSION.SDK_INT >= 28) candidate.longVersionCode else candidate.versionCode.toLong()
    val currentCode = if (Build.VERSION.SDK_INT >= 28) installed.longVersionCode else installed.versionCode.toLong()
    check(nextCode > currentCode) { "APK is not an upgrade" }
    val currentCertificates = certificates(installed)
    check(currentCertificates.isNotEmpty() && certificates(candidate) == currentCertificates) { "APK signer mismatch" }
    check(candidate.applicationInfo?.minSdkVersion?.let { it <= Build.VERSION.SDK_INT } == true) { "Unsupported Android version" }
  }

  private fun install(): String = synchronized(gate) {
    check(!running) { "Download still active" }
    val hash = readyHash ?: error("Download the APK first")
    val version = readyVersion ?: error("Download the APK first")
    val file = directory().resolve("update.apk")
    check(file.isFile) { "Cached APK missing" }
    val digest = MessageDigest.getInstance("SHA-256")
    file.inputStream().use { input ->
      val buffer = ByteArray(64 * 1024)
      while (true) {
        val count = input.read(buffer)
        if (count == -1) break
        digest.update(buffer, 0, count)
      }
    }
    check(hex(digest.digest()) == hash) { "Cached APK changed" }
    verifyPackage(file, version)
    val context = context()
    if (Build.VERSION.SDK_INT >= 26 && !context.packageManager.canRequestPackageInstalls()) {
      context.startActivity(
        Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + context.packageName))
          .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      )
      return@synchronized "permission"
    }
    val uri = FileProvider.getUriForFile(context, context.packageName + ".appupdates", file)
    context.startActivity(
      Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive")
        .apply { clipData = ClipData.newRawUri("JW Timer update", uri) }
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION)
    )
    "opened"
  }
}
