package com.limaputra.app;

import android.content.Context;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private WebView printView;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getBridge().getWebView().addJavascriptInterface(new PrintBridge(), "AndroidPrint");
    }

    private class PrintBridge {
        @JavascriptInterface
        public void print(final String html) {
            runOnUiThread(() -> printHtml(html));
        }
    }

    private void printHtml(String html) {
        WebView webView = new WebView(this);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                PrintManager manager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                if (manager == null) return;
                String jobName = "Struk LimaPutra";
                PrintDocumentAdapter adapter = view.createPrintDocumentAdapter(jobName);
                manager.print(jobName, adapter, new PrintAttributes.Builder().build());
                printView = null;
            }
        });
        webView.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
        // Keep a reference until the print adapter is created, otherwise the WebView is collected.
        printView = webView;
    }
}
