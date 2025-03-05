import AppIntents
import SwiftUI
import WidgetKit

struct OrbExpandedNotification: View {
  var message: String

  var mic: Bool
  var speaker: Bool

  var body: some View {
    HStack {
      VStack {
        Text(message)
      }
      Spacer()

      if #available(iOS 17.0, *) {
        Button(intent: ToggleMic()) {
          if mic {
            Image(systemName: "microphone")
              .foregroundStyle(.green)
          } else {
            Image(systemName: "microphone.slash")
              .foregroundStyle(.red)
          }
        }
        .buttonStyle(.plain)
        .frame(width: 20, height: 20)

        Button(intent: ToggleSpeaker()) {
          if speaker {
            Image(systemName: "speaker.wave.3")
              .foregroundStyle(.green)
          } else {
            Image(systemName: "speaker.slash")
              .foregroundStyle(.red)
          }
        }
        .buttonStyle(.plain)
        .frame(width: 20, height: 20)
      }
      Circle()
        .fill(Color.green)
        .aspectRatio(contentMode: .fill)
        .frame(width: 64, height: 64)
        .padding()
    }
    .padding()
  }
}