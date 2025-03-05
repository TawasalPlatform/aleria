// if you want to have separate files for each intent, add it at app.json/plugins/withLiveActivity

import AppIntents

@available(iOS 16.0, macOS 13.0, watchOS 9.0, tvOS 16.0, *)
struct ToggleMic: AppIntent, LiveActivityIntent {
  static var title: LocalizedStringResource = "Toggle Aleria mic"
  static var description = IntentDescription("Aleria will stop listening")

  func perform() async throws -> some IntentResult {
    NotificationCenter.default.post(
      name: Notification.Name("ToggleMic"),
      object: nil,
      userInfo: [:]
    )
    return .result()
  }
}

@available(iOS 16.0, macOS 13.0, watchOS 9.0, tvOS 16.0, *)
struct ToggleSpeaker: AppIntent, LiveActivityIntent {
  static var title: LocalizedStringResource = "Toggle Aleria speaker"
  static var description = IntentDescription("Aleria will stop speaking")

  func perform() async throws -> some IntentResult {
    NotificationCenter.default.post(
      name: Notification.Name("ToggleSpeaker"),
      object: nil,
      userInfo: [:]
    )
    return .result()
  }
}
