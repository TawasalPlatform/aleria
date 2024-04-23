//
//  ContentView.swift
//  aleria
//
//  Created by er on 23.04.2024.
//

import SwiftUI
import WebKit

//class UserData: ObservableObject, Encodable {
//    var userId: Int
//    var phoneNumber: String
//    var permissions: [String]
//    var walletAddress: String
//    @Published var showModal: Bool = false
//    @Published var modalURL: String = ""
//    
//    init(userId: Int, phoneNumber: String, permissions: [String], walletAddress: String) {
//        self.userId = userId
//        self.phoneNumber = phoneNumber
//        self.permissions = permissions
//        self.walletAddress = walletAddress
//    }
//    
//    enum CodingKeys: CodingKey {
//        case userId, phoneNumber, permissions, walletAddress
//    }
//
//    func encode(to encoder: Encoder) throws {
//        var container = encoder.container(keyedBy: CodingKeys.self)
//        try container.encode(userId, forKey: .userId)
//        try container.encode(phoneNumber, forKey: .phoneNumber)
//        try container.encode(permissions, forKey: .permissions)
//        try container.encode(walletAddress, forKey: .walletAddress)
//    }
//}

struct WebView: UIViewRepresentable {
    var url: String
//    var userData: UserData
    
    func makeUIView(context: Context) -> WKWebView {
        let userContentController = WKUserContentController()

        let config = WKWebViewConfiguration()

        config.userContentController = userContentController

      let webView = WKWebView(frame: .zero, configuration: config)
        webView.scrollView.isScrollEnabled = true
        webView.scrollView.bouncesZoom = false
        webView.scrollView.minimumZoomScale = 1.0
        webView.scrollView.maximumZoomScale = 1.0
        webView.navigationDelegate = context.coordinator
        webView.isOpaque = true
        webView.backgroundColor = UIColor.clear
        webView.scrollView.backgroundColor = UIColor.clear
        webView.allowsBackForwardNavigationGestures = true

        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {
        if let url = URL(string: self.url) {
            let request = URLRequest(url: url)
            uiView.load(request)
        }
    }

    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }
    
    class Coordinator: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
        var parent: WebView

        init(_ parent: WebView) {
            self.parent = parent
        }

        func topMostViewController() -> UIViewController? {
            var topController = UIApplication.shared.windows.first?.rootViewController
            while let presentedViewController = topController?.presentedViewController {
                topController = presentedViewController
            }
            return topController
        }

        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            print("received message", message)
        }

//        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
//            let jsonEncoder = JSONEncoder()
//            if let jsonData = try? jsonEncoder.encode(parent.userData),
//               let jsonString = String(data: jsonData, encoding: .utf8) {
//                let jsString = "window.tawasal = \(jsonString);"
//                webView.evaluateJavaScript(jsString, completionHandler: nil)
//            }
//        }
//
//        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
//            if let url = navigationAction.request.url,
//               navigationAction.navigationType == .linkActivated {
//                if url.absoluteString != parent.url {
//                    print("open in modal")
//                    DispatchQueue.main.async {
//                        self.parent.userData.modalURL = url.absoluteString
//                        self.parent.userData.showModal.toggle()
//                    }
//                    decisionHandler(.cancel)
//                    return
//                }
//            }
//            decisionHandler(.allow)
//        }
    }
}

struct ContentView: View {
//    @ObservedObject var userData: UserData = UserData(userId: 626100, phoneNumber: "79991112233", permissions: ["canPay"], walletAddress: "0x0111111")
        
    var body: some View {
        WebView(url: "https://aleria.cloud"
//                , userData: userData
        )
        .background(Color.clear)
    }
}

#Preview {
    ContentView()
}
