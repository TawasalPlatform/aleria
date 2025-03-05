import ActivityKit
import ExpoModulesCore

// Define a simple log handler
struct ConsoleLogHandler: LogHandler {
  func log(type: ExpoModulesCore.LogType, _ message: String) {
    handleLog(message: message)
  }

  func handleLog(message: String) {
    print(message)
  }
}

// Initialize the logger with a log handler
let consoleHandler = ConsoleLogHandler()
let logger = Logger(logHandlers: [consoleHandler])

class MissingCurrentWindowSceneException: Exception {
  override var reason: String {
    "Cannot determine the current window scene in which to present the modal for requesting a review."
  }
}

public class ReactNativeWidgetExtensionModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ReactNativeWidgetExtension")

    Events("ToggleMic", "ToggleSpeaker")

    Function("areActivitiesEnabled") { () -> Bool in
      logger.info("areActivitiesEnabled()")

      if #available(iOS 16.2, *) {
        return ActivityAuthorizationInfo().areActivitiesEnabled
      } else {
        return false
      }
    }

    Function("startActivity") {
      (message: String, mic: Bool, speaker: Bool) in
      logger.info("startActivity()")

      if #available(iOS 16.2, *) {
        listen(event: "ToggleMic")
        listen(event: "ToggleSpeaker")

        let attributes = OrbLiveActivityAttributes(message: message)
        let contentState = OrbLiveActivityAttributes.ContentState(mic: mic, speaker: speaker)

        let activityContent = ActivityContent(
          state: contentState,
          staleDate: Calendar.current.date(byAdding: .minute, value: 30, to: Date())!
        )

        do {
          let activity = try Activity.request(attributes: attributes, content: activityContent)
          logger.info("Requested a Live Activity \(String(describing: activity.id)).")
        } catch {
          logger.info("Error requesting Live Activity \(error.localizedDescription).")
        }
      }
    }

    Function("updateActivity") {
      (mic: Bool, speaker: Bool) in
      logger.info("updateActivity()")

      if #available(iOS 16.2, *) {
        let contentState = OrbLiveActivityAttributes.ContentState(mic: mic, speaker: speaker)
        let alertConfiguration = AlertConfiguration(
          title: "Activity update!", body: "This is the alert text", sound: .default
        )
        let updatedContent = ActivityContent(state: contentState, staleDate: nil)

        Task {
          for activity in Activity<OrbLiveActivityAttributes>.activities {
            await activity.update(updatedContent, alertConfiguration: alertConfiguration)
            logger.info("Updated the Live Activity: \(activity.id)")
          }
        }
      }
    }

    Function("endActivity") {
      () in
      logger.info("endActivity()")

      if #available(iOS 16.2, *) {
        self.removeListener(event: "ToggleMic")
        self.removeListener(event: "ToggleSpeaker")
        let contentState = OrbLiveActivityAttributes.ContentState(mic: false, speaker: false)
        let finalContent = ActivityContent(state: contentState, staleDate: nil)

        Task {
          for activity in Activity<OrbLiveActivityAttributes>.activities {
            await activity.end(finalContent, dismissalPolicy: .immediate)
            logger.info("Ending the Live Activity: \(activity.id)")
          }
        }
      }
    }
  }

  var listeners: [String: AnyObject] = [:]

  func listen(event: String) {
    listeners[event] = NotificationCenter.default.addObserver(
      forName: Notification.Name(event),
      object: nil,
      queue: .main
    ) { notification in
      print("native \(event) called")
      if let userInfo = notification.userInfo as? [String: Any?] {
        self.sendEvent(event, userInfo)
      } else {
        self.sendEvent(event, [:])
      }
    }
  }

  func removeListener(event: String) {
    if let listener = listeners[event] {
      NotificationCenter.default.removeObserver(listener)
    }
  }
}
