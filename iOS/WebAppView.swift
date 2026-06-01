import SwiftUI
import WebKit

struct WebAppView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.isOpaque = false
        webView.backgroundColor = .clear
        webView.scrollView.backgroundColor = .clear

        if let indexURL = Bundle.main.url(forResource: "index", withExtension: "html"),
           let html = try? String(contentsOf: indexURL, encoding: .utf8) {
            let bundledHTML = html.replacingOccurrences(
                of: "<script type=\"module\" src=\"script.js\"></script>",
                with: "<script>\(bundledScript())</script>"
            )
            webView.loadHTMLString(
                bundledHTML,
                baseURL: indexURL.deletingLastPathComponent()
            )
        }

        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {
    }

    private func bundledScript() -> String {
        guard
            let gameURL = Bundle.main.url(forResource: "game", withExtension: "js"),
            let scriptURL = Bundle.main.url(forResource: "script", withExtension: "js"),
            let gameSource = try? String(contentsOf: gameURL, encoding: .utf8),
            let scriptSource = try? String(contentsOf: scriptURL, encoding: .utf8)
        else {
            return ""
        }

        return [
            gameSource
                .replacingOccurrences(of: "export const ", with: "const ")
                .replacingOccurrences(of: "export function ", with: "function "),
            scriptSource.replacingOccurrences(
                of: #"""
import {
  MAX_QUESTIONS_PER_ROUND,
  addGeneratedResult,
  answerCurrentQuestion,
  createNewGame,
  refreshCurrentQuestion,
  resetRound,
  skipCurrentQuestion
} from './game.js';
"""#,
                with: ""
            )
        ].joined(separator: "\n")
    }
}
