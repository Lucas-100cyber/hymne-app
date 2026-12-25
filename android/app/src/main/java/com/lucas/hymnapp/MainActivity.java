package com.lucas.hymnapp;

import android.graphics.Color;
import android.os.Bundle;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setBackgroundDrawableResource(
            R.drawable.launch_background
        );

        WebView webView = getBridge().getWebView();

        if (webView != null) {
            webView.setBackgroundColor(Color.rgb(23, 61, 48));
            webView.setBackgroundColor(Color.TRANSPARENT);
        }
    }
}