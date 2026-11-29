package expo.modules.meetingschedulepicker

import android.app.Activity
import android.app.AlertDialog
import android.app.Dialog
import android.app.TimePickerDialog
import android.text.format.DateFormat
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.Locale
import java.util.concurrent.atomic.AtomicBoolean

class MeetingSchedulePickerModule : Module() {
  private var dialog: Dialog? = null

  override fun definition() = ModuleDefinition {
    Name("MeetingSchedulePicker")
    AsyncFunction("pickDay") { selected: Int, title: String, labels: List<String>, promise: Promise ->
      if (selected !in 1..7 || labels.size != 7) {
        promise.resolve(null)
      } else show(promise) { activity, finish ->
        AlertDialog.Builder(activity).setTitle(title)
          .setSingleChoiceItems(labels.toTypedArray(), selected - 1) { picker, index ->
            finish(index + 1)
            picker.dismiss()
          }
          .setNegativeButton(android.R.string.cancel) { _, _ -> finish(null) }
          .create()
      }
    }
    AsyncFunction("pickTime") { hour: Int, minute: Int, promise: Promise ->
      if (hour !in 0..23 || minute !in 0..59) {
        promise.resolve(null)
      } else show(promise) { activity, finish ->
        TimePickerDialog(activity, { _, pickedHour, pickedMinute ->
          finish(String.format(Locale.ROOT, "%02d:%02d", pickedHour, pickedMinute))
        }, hour, minute, DateFormat.is24HourFormat(activity))
      }
    }
    OnDestroy {
      appContext.currentActivity?.runOnUiThread { dialog?.dismiss(); dialog = null }
    }
  }

  private fun show(promise: Promise, create: (Activity, (Any?) -> Unit) -> Dialog) {
    val activity = appContext.currentActivity
    if (activity == null) { promise.resolve(null); return }
    activity.runOnUiThread {
      if (activity.isFinishing || activity.isDestroyed || dialog?.isShowing == true) {
        promise.resolve(null)
        return@runOnUiThread
      }
      val settled = AtomicBoolean(false)
      val finish: (Any?) -> Unit = { value ->
        if (settled.compareAndSet(false, true)) promise.resolve(value)
      }
      try {
        val picker = create(activity, finish)
        dialog = picker
        picker.setOnDismissListener {
          finish(null)
          if (dialog === picker) dialog = null
        }
        picker.show()
      } catch (_: Exception) {
        dialog = null
        finish(null)
      }
    }
  }
}
