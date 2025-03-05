import ActivityKit
import SwiftUI
import WidgetKit

struct OrbLiveActivityAttributes: ActivityAttributes {
  public struct ContentState: Codable, Hashable {
    var mic: Bool
    var speaker: Bool
  }

  var message: String
}
