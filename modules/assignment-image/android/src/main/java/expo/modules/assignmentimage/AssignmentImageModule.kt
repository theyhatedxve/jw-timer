package expo.modules.assignmentimage

import android.app.Activity
import android.content.ClipData
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.net.Uri
import android.provider.DocumentsContract
import android.text.Layout
import android.text.StaticLayout
import android.text.TextPaint
import androidx.core.content.FileProvider
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.UUID
import java.util.concurrent.Executors
import org.json.JSONObject

class AssignmentImageFileProvider : FileProvider()

private const val SAVE_IMAGE_REQUEST = 8742
private const val SHARE_RETENTION_MS = 24L * 60 * 60 * 1000
private const val IMAGE_WIDTH = 1080
private const val PADDING = 72

class AssignmentImageModule : Module() {
  private val gate = Any()
  private var busy = false
  private var pendingSave: Promise? = null
  private var pendingFile: File? = null
  private val io = Executors.newSingleThreadExecutor()

  override fun definition() = ModuleDefinition {
    Name("AssignmentImage")

    AsyncFunction("render") { model: Map<String, Any?> ->
      begin()
      try { render(model) } finally { end() }
    }
    AsyncFunction("save") { uri: String, filename: String, promise: Promise ->
      begin()
      try {
        val file = previewFile(uri)
        checkFilename(filename)
        val activity = appContext.throwingActivity
        synchronized(gate) { pendingSave = promise; pendingFile = file }
        activity.runOnUiThread {
          try {
            check(!activity.isFinishing && !activity.isDestroyed) { "Activity unavailable" }
            activity.startActivityForResult(Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
              addCategory(Intent.CATEGORY_OPENABLE)
              type = "image/png"
              putExtra(Intent.EXTRA_TITLE, filename)
            }, SAVE_IMAGE_REQUEST)
          } catch (_: Exception) { finishSave(null, "The Android save dialog could not open.") }
        }
      } catch (_: Exception) { finishSave(promise, "The assignment image could not be saved.") }
    }
    OnActivityResult { _, (requestCode, resultCode, intent) ->
      if (requestCode == SAVE_IMAGE_REQUEST && pendingSave != null) {
        if (resultCode != Activity.RESULT_OK) {
          finishSave(null, null, "cancelled")
        } else {
          val destination = intent?.data
          if (destination == null || destination.scheme != "content") {
            finishSave(null, "Android did not provide a valid save destination.")
          } else {
            val source = synchronized(gate) { pendingFile }
            io.execute {
              try {
                check(source != null && source.isFile) { "Preview expired" }
                context().contentResolver.openOutputStream(destination, "wt").use { output ->
                  checkNotNull(output) { "Save destination unavailable" }
                  source.inputStream().use { input -> input.copyTo(output) }
                }
                finishSave(null, null, "saved")
              } catch (_: Exception) {
                // The user-selected document was created for this operation; remove partial output.
                try { DocumentsContract.deleteDocument(context().contentResolver, destination) } catch (_: Exception) { }
                finishSave(null, "The assignment image could not be saved. Check available storage and try again.")
              }
            }
          }
        }
      }
    }
    AsyncFunction("share") { uri: String, filename: String, promise: Promise ->
      shareOutput(filename, "image/png", "Share assignment image", promise) { output ->
        checkFilename(filename)
        val source = previewFile(uri)
        source.copyTo(output, overwrite = false)
      }
    }
    AsyncFunction("shareSchedule") { serialized: String, filename: String, promise: Promise ->
      shareOutput(filename, "application/json", "Share schedule file", promise) { output ->
        check(Regex("^JW-Timer-(midweek|weekend)-\\d{4}-\\d{2}-\\d{2}\\.jwtschedule$").matches(filename)) { "Invalid filename" }
        check(serialized.length in 1..16384) { "Schedule file too large" }
        val bytes = serialized.toByteArray(Charsets.UTF_8)
        check(bytes.size in 1..16384) { "Schedule file too large" }
        validateSchedule(serialized, filename)
        output.outputStream().use { it.write(bytes) }
      }
    }
    Function("release") { uri: String ->
      try {
        val file = previewFile(uri)
        synchronized(gate) { if (file != pendingFile) file.delete() }
      } catch (_: Exception) { }
    }
    Function("clear") {
      // Reset runs after all database/preview consumers are unmounted.
      synchronized(gate) {
        check(!busy) { "An image operation is still open" }
        val cache = File(context().cacheDir, "assignment-images")
        check(!cache.exists() || cache.deleteRecursively()) { "Assignment image cache could not be cleared" }
      }
    }
    OnDestroy {
      finishSave(null, "Image operation interrupted. Open the preview again.")
      io.shutdown()
    }
  }

  private fun context() = appContext.reactContext ?: error("App context unavailable")

  // Both PNG and schedule files use the same scoped provider, lifetime and chooser semantics.
  private fun shareOutput(filename: String, mime: String, title: String, promise: Promise, write: (File) -> Unit) {
    begin()
    var shared: File? = null
    try {
      check(!filename.contains('/') && !filename.contains('\\') && filename.length <= 100) { "Invalid filename" }
      cleanupExpired()
      val folder = File(directory("shared"), UUID.randomUUID().toString())
      check(folder.mkdirs()) { "Share cache unavailable" }
      val output = File(folder, filename)
      shared = output
      write(output)
      val activity = appContext.throwingActivity
      val content = FileProvider.getUriForFile(context(), context().packageName + ".assignmentimages", output)
      val send = Intent(Intent.ACTION_SEND).apply {
        type = mime
        putExtra(Intent.EXTRA_STREAM, content)
        clipData = ClipData.newUri(context().contentResolver, filename, content)
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      }
      activity.runOnUiThread {
        try {
          check(!activity.isFinishing && !activity.isDestroyed) { "Activity unavailable" }
          activity.startActivity(Intent.createChooser(send, title).apply {
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
          })
          // Chooser launch is not proof that the user sent the file.
          promise.resolve("opened")
        } catch (_: Exception) {
          output.delete()
          folder.delete()
          promise.reject("ERR_ASSIGNMENT_SHARE", "No app could open the assignment file.", null)
        } finally { end() }
      }
    } catch (_: Exception) {
      shared?.delete()
      shared?.parentFile?.delete()
      end()
      promise.reject("ERR_ASSIGNMENT_SHARE", "The assignment file could not be shared.", null)
    }
  }

  private fun validateSchedule(serialized: String, filename: String) {
    val value = JSONObject(serialized)
    val fields = setOf("format", "version", "scheduleId", "revision", "congregationName", "meetingType", "meetingDate", "assignments")
    check(value.keys().asSequence().toSet() == fields && value.get("format") == "jw-timer-schedule" &&
      value.get("version") == 1) { "Invalid schedule format" }
    check(Regex("^[a-f0-9]{32}$").matches(value.getString("scheduleId"))) { "Invalid schedule identity" }
    val revision = value.get("revision") as? Number ?: error("Invalid revision")
    check(revision.toDouble().isFinite() && revision.toDouble() >= 1 && revision.toDouble() <= 9007199254740991.0 &&
      revision.toDouble() == revision.toLong().toDouble()) { "Invalid revision" }
    val meetingType = value.getString("meetingType")
    val date = value.getString("meetingDate")
    check(meetingType in listOf("midweek", "weekend") && Regex("^\\d{4}-\\d{2}-\\d{2}$").matches(date) &&
      filename == "JW-Timer-$meetingType-$date.jwtschedule") { "Invalid schedule meeting" }
    fun validName(input: Any): Boolean = input is String && input.isNotBlank() && input.trim() == input && input.length <= 100 &&
      input.none { it.code < 32 || it.code == 127 }
    check(validName(value.get("congregationName"))) { "Invalid congregation name" }
    val assignments = value.getJSONObject("assignments")
    val keys = setOf("mic-server-1", "mic-server-2", "timer", "microphone-adjuster", "laptop-operator", "sound-operator")
    check(assignments.keys().asSequence().toSet() == keys) { "Invalid assignment slots" }
    for (key in keys) check(assignments.isNull(key) || validName(assignments.get(key))) { "Invalid publisher name" }
  }

  private fun begin() = synchronized(gate) {
    check(!busy) { "An assignment image operation is already open" }
    busy = true
  }

  private fun end() = synchronized(gate) { busy = false }

  private fun finishSave(fallback: Promise?, error: String?, result: String = "cancelled") {
    val promise = synchronized(gate) {
      val active = pendingSave ?: fallback
      pendingSave = null
      pendingFile = null
      busy = false
      active
    } ?: return
    if (error == null) promise.resolve(result)
    else promise.reject("ERR_ASSIGNMENT_SAVE", error, null)
  }

  private fun directory(name: String): File {
    val directory = File(context().cacheDir, "assignment-images/$name")
    check(directory.isDirectory || directory.mkdirs()) { "Image cache unavailable" }
    return directory
  }

  private fun previewFile(uri: String): File {
    val parsed = Uri.parse(uri)
    check(parsed.scheme == "file") { "Invalid preview URI" }
    val file = File(checkNotNull(parsed.path)).canonicalFile
    check(file.parentFile == directory("previews").canonicalFile &&
      Regex("^[a-f0-9-]{36}\\.png$").matches(file.name) && file.isFile) { "Preview expired" }
    return file
  }

  private fun checkFilename(filename: String) {
    check(Regex("^JW-Timer-(midweek|weekend)-\\d{4}-\\d{2}-\\d{2}\\.png$").matches(filename)) { "Invalid filename" }
  }

  private fun cleanupExpired() {
    val cutoff = System.currentTimeMillis() - SHARE_RETENTION_MS
    for (name in listOf("previews", "shared")) {
      for (file in directory(name).listFiles().orEmpty()) {
        if (file.lastModified() < cutoff) file.deleteRecursively()
      }
    }
  }

  private fun text(model: Map<String, Any?>, key: String, maximum: Int): String {
    val value = model[key] as? String ?: error("Missing image text")
    check(value.isNotBlank() && value.length <= maximum && value.none { it.code < 32 || it.code == 127 }) { "Invalid image text" }
    return value
  }

  private fun layout(
    value: String,
    size: Float,
    color: String,
    bold: Boolean = false,
    maxWidth: Int = IMAGE_WIDTH - PADDING * 2,
    letterSpacing: Float = 0f,
    italic: Boolean = false,
  ): StaticLayout {
    val paint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
      textSize = size
      this.color = Color.parseColor(color)
      this.letterSpacing = letterSpacing
      typeface = Typeface.create(
        "sans-serif",
        when {
          bold -> Typeface.BOLD
          italic -> Typeface.ITALIC
          else -> Typeface.NORMAL
        },
      )
    }
    return StaticLayout.Builder.obtain(value, 0, value.length, paint, maxWidth.coerceAtLeast(1))
      .setAlignment(Layout.Alignment.ALIGN_NORMAL).setIncludePad(false)
      .setBreakStrategy(Layout.BREAK_STRATEGY_HIGH_QUALITY).setLineSpacing(5f, 1f).build()
  }

  private fun render(model: Map<String, Any?>): Map<String, Any> {
    cleanupExpired()
    val rows = model["rows"] as? List<*> ?: error("Missing assignments")
    val keys = listOf("mic-server-1", "mic-server-2", "timer", "microphone-adjuster", "laptop-operator", "sound-operator")
    check(rows.size == keys.size) { "Invalid assignment slots" }

    val outerPad = 56
    val headerPadX = 64
    val headerPadTop = 60
    val headerPadBottom = 52
    val headerInnerWidth = IMAGE_WIDTH - headerPadX * 2
    val cardLeft = outerPad.toFloat()
    val cardRight = (IMAGE_WIDTH - outerPad).toFloat()
    val rowPadX = 40
    val rowPadY = 30
    val badgeSize = 58
    val badgeGap = 28
    val rowTextWidth = (IMAGE_WIDTH - outerPad * 2) - rowPadX * 2 - badgeSize - badgeGap

    val rawRows = rows.mapIndexed { index, input ->
      val row = input as? Map<*, *> ?: error("Invalid assignment row")
      check(row["key"] == keys[index]) { "Invalid assignment order" }
      val label = row["label"] as? String ?: error("Missing task label")
      val name = row["publisherName"] as? String ?: error("Missing publisher name")
      check(label.isNotBlank() && label.length <= 60 && name.isNotBlank() && name.length <= 100 &&
        (label + name).none { it.code < 32 || it.code == 127 }) { "Invalid assignment text" }
      Triple(label, name, name != "Not assigned")
    }

    val assignedCount = rawRows.count { it.third }
    val meetingTagText = (text(model, "meetingLabel", 10) + " meeting").uppercase()
    val countTagText = "$assignedCount / ${keys.size} ASSIGNED"

    val pillTextPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      textSize = 27f
      color = Color.WHITE
      letterSpacing = 0.06f
      typeface = Typeface.create("sans-serif", Typeface.BOLD)
    }
    val countTextPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      textSize = 26f
      color = Color.parseColor("#087A71")
      letterSpacing = 0.05f
      typeface = Typeface.create("sans-serif", Typeface.BOLD)
    }
    val pillHeight = 56f
    val meetingPillWidth = pillTextPaint.measureText(meetingTagText) + 52f
    val countPillWidth = countTextPaint.measureText(countTagText) + 48f
    val pillsSideBySide = meetingPillWidth + countPillWidth + 24f <= headerInnerWidth
    val pillRowHeight = if (pillsSideBySide) pillHeight.toInt() else (pillHeight * 2 + 16).toInt()

    val title = layout(text(model, "congregationName", 100), 68f, "#183130", bold = true, maxWidth = headerInnerWidth)
    val date = layout(text(model, "dateLabel", 100), 38f, "#536B65", maxWidth = headerInnerWidth)
    val headerHeight = headerPadTop + pillRowHeight + 32 + title.height + 14 + date.height + headerPadBottom

    val heading = layout("ASSIGNED TASKS", 28f, "#536B65", bold = true, maxWidth = IMAGE_WIDTH - outerPad * 2, letterSpacing = 0.08f)

    data class MeasuredRow(
      val index: Int,
      val labelLayout: StaticLayout,
      val nameLayout: StaticLayout,
      val assigned: Boolean,
      val height: Int,
    )

    val entries = rawRows.mapIndexed { index, (label, name, assigned) ->
      val labelLayout = layout(label, 32f, "#536B65", bold = false, maxWidth = rowTextWidth)
      val nameLayout = if (assigned) {
        layout(name, 50f, "#183130", bold = true, maxWidth = rowTextWidth)
      } else {
        layout(name, 42f, "#8A9B95", bold = false, maxWidth = rowTextWidth, italic = true)
      }
      val textStackHeight = labelLayout.height + 8 + nameLayout.height
      val rowHeight = maxOf(badgeSize, textStackHeight) + rowPadY * 2
      MeasuredRow(index, labelLayout, nameLayout, assigned, rowHeight)
    }

    val cardTop = headerHeight + 44 + heading.height + 24
    val cardHeight = entries.sumOf { it.height }
    val footer = layout("JW Timer", 26f, "#8A9B95", bold = true, maxWidth = IMAGE_WIDTH - outerPad * 2, letterSpacing = 0.06f)
    val height = cardTop + cardHeight + 36 + footer.height + 44
    check(height in 1..8192) { "Assignment image is too large" }

    val bitmap = Bitmap.createBitmap(IMAGE_WIDTH, height, Bitmap.Config.ARGB_8888)
    val output = File(directory("previews"), UUID.randomUUID().toString() + ".png")
    try {
      val canvas = Canvas(bitmap)
      canvas.drawColor(Color.parseColor("#F4F7F5"))

      // Calm mint header band.
      val headerBg = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.parseColor("#E6F2F0") }
      canvas.drawRect(0f, 0f, IMAGE_WIDTH.toFloat(), headerHeight.toFloat(), headerBg)
      val headerBorder = Paint().apply { color = Color.parseColor("#D2E3DF"); strokeWidth = 2f }
      canvas.drawLine(0f, headerHeight.toFloat(), IMAGE_WIDTH.toFloat(), headerHeight.toFloat(), headerBorder)

      // Top meeting-type and assigned-count pills.
      val pillY = headerPadTop.toFloat()
      val meetingPillBg = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.parseColor("#087A71") }
      val meetingRect = RectF(headerPadX.toFloat(), pillY, headerPadX + meetingPillWidth, pillY + pillHeight)
      canvas.drawRoundRect(meetingRect, pillHeight / 2f, pillHeight / 2f, meetingPillBg)
      val pillMetrics = pillTextPaint.fontMetrics
      val pillBaseline = meetingRect.centerY() - (pillMetrics.ascent + pillMetrics.descent) / 2f
      canvas.drawText(meetingTagText, meetingRect.left + 26f, pillBaseline, pillTextPaint)

      val countPillBg = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE }
      val countRect = if (pillsSideBySide) {
        RectF(IMAGE_WIDTH - headerPadX - countPillWidth, pillY, (IMAGE_WIDTH - headerPadX).toFloat(), pillY + pillHeight)
      } else {
        RectF(headerPadX.toFloat(), pillY + pillHeight + 16f, headerPadX + countPillWidth, pillY + pillHeight * 2 + 16f)
      }
      canvas.drawRoundRect(countRect, pillHeight / 2f, pillHeight / 2f, countPillBg)
      val countMetrics = countTextPaint.fontMetrics
      val countBaseline = countRect.centerY() - (countMetrics.ascent + countMetrics.descent) / 2f
      canvas.drawText(countTagText, countRect.left + 24f, countBaseline, countTextPaint)

      // Congregation name and meeting date.
      var y = (headerPadTop + pillRowHeight + 32).toFloat()
      canvas.save(); canvas.translate(headerPadX.toFloat(), y); title.draw(canvas); canvas.restore()
      y += title.height + 14
      canvas.save(); canvas.translate(headerPadX.toFloat(), y); date.draw(canvas); canvas.restore()

      // Section label.
      val headingY = (headerHeight + 44).toFloat()
      canvas.save(); canvas.translate((outerPad + 8).toFloat(), headingY); heading.draw(canvas); canvas.restore()

      // Elevated white task schedule card.
      val cardRect = RectF(cardLeft, cardTop.toFloat(), cardRight, (cardTop + cardHeight).toFloat())
      val cardBg = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE }
      val cardStroke = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#DCE5E1")
        style = Paint.Style.STROKE
        strokeWidth = 2f
      }
      canvas.drawRoundRect(cardRect, 32f, 32f, cardBg)
      canvas.drawRoundRect(cardRect, 32f, 32f, cardStroke)

      val divider = Paint().apply { color = Color.parseColor("#E4EBE7"); strokeWidth = 2f }
      val assignedBadgeBg = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.parseColor("#E6F2F0") }
      val emptyBadgeBg = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.parseColor("#F1F5F3") }
      val badgeNumPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        textSize = 30f
        textAlign = Paint.Align.CENTER
        typeface = Typeface.create("sans-serif", Typeface.BOLD)
      }
      val badgeMetrics = badgeNumPaint.fontMetrics

      var rowY = cardTop.toFloat()
      entries.forEachIndexed { index, entry ->
        if (index > 0) {
          canvas.drawLine(cardLeft + rowPadX, rowY, cardRight - rowPadX, rowY, divider)
        }
        val badgeLeft = cardLeft + rowPadX
        val badgeTop = rowY + (entry.height - badgeSize) / 2f
        val badgeRect = RectF(badgeLeft, badgeTop, badgeLeft + badgeSize, badgeTop + badgeSize)
        canvas.drawRoundRect(badgeRect, 16f, 16f, if (entry.assigned) assignedBadgeBg else emptyBadgeBg)
        badgeNumPaint.color = Color.parseColor(if (entry.assigned) "#087A71" else "#8A9B95")
        val numBaseline = badgeRect.centerY() - (badgeMetrics.ascent + badgeMetrics.descent) / 2f
        canvas.drawText((entry.index + 1).toString(), badgeRect.centerX(), numBaseline, badgeNumPaint)

        val textX = badgeLeft + badgeSize + badgeGap
        val textStackHeight = entry.labelLayout.height + 8 + entry.nameLayout.height
        val textStartY = rowY + (entry.height - textStackHeight) / 2f
        canvas.save(); canvas.translate(textX, textStartY); entry.labelLayout.draw(canvas); canvas.restore()
        canvas.save(); canvas.translate(textX, textStartY + entry.labelLayout.height + 8); entry.nameLayout.draw(canvas); canvas.restore()

        rowY += entry.height
      }

      // Quiet footer caption.
      val footerY = (cardTop + cardHeight + 36).toFloat()
      val footerX = (IMAGE_WIDTH - footer.getLineWidth(0)) / 2f
      canvas.save(); canvas.translate(footerX, footerY); footer.draw(canvas); canvas.restore()

      output.outputStream().use { stream -> check(bitmap.compress(Bitmap.CompressFormat.PNG, 100, stream)) { "PNG encoding failed" } }
      return mapOf("uri" to Uri.fromFile(output).toString(), "width" to IMAGE_WIDTH, "height" to height)
    } catch (error: Exception) {
      output.delete()
      throw error
    } finally { bitmap.recycle() }
  }
}
