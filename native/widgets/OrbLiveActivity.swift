import ActivityKit
import SwiftUI
import WidgetKit

struct OrbLiveActivity: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: OrbLiveActivityAttributes.self) { attributes in
      OrbExpandedNotification(
        message: attributes.attributes.message,
        mic: attributes.state.mic,
        speaker: attributes.state.speaker
      )
    } dynamicIsland: { attributes in
      DynamicIsland {
        // Expanded UI goes here.  Compose the expanded UI through
        // various regions, like leading/trailing/center/bottom
        // DynamicIslandExpandedRegion(.leading) {
        //   Text("Leading")
        // }
        // DynamicIslandExpandedRegion(.trailing) {
        //   Text("Trailing")
        // }
        DynamicIslandExpandedRegion(.bottom) {
          HStack {
            Text(attributes.attributes.message)
            Spacer()
            Circle()
              .fill(Color.green)
              .aspectRatio(contentMode: .fill)
              .frame(width: 42, height: 42)
          }
        }
      } compactLeading: {
        Text(attributes.attributes.message)
          .padding(4)
      } compactTrailing: {
        Circle()
          .fill(Color.green)
          .aspectRatio(contentMode: .fill)
          //          .padding(4)
          .padding(.leading, 16)
      } minimal: {
        Circle()
          .fill(Color.green)
          .aspectRatio(contentMode: .fill)
          .frame(width: 20, height: 20)
      }
      // .widgetURL(URL(string: "https://aqw2.com"))
      // .keylineTint(Color.red)
    }
  }
}

struct OrbLiveActivityPreviews: PreviewProvider {
  static let attributes = OrbLiveActivityAttributes(message: "just orbing around")
  static let contentState = OrbLiveActivityAttributes.ContentState(mic: true, speaker: true)

  static var previews: some View {
    attributes
      .previewContext(contentState, viewKind: .content)
      .previewDisplayName("Expanded Notification")
    attributes
      .previewContext(contentState, viewKind: .dynamicIsland(.compact))
      .previewDisplayName("Island Compact")
    attributes
      .previewContext(contentState, viewKind: .dynamicIsland(.expanded))
      .previewDisplayName("Island Expanded")
    attributes
      .previewContext(contentState, viewKind: .dynamicIsland(.minimal))
      .previewDisplayName("Minimal")
  }
}
