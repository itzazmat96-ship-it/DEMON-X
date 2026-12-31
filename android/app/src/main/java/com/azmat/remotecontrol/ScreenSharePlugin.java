package com.azmat.remotecontrol;

import android.app.Activity;
import android.content.Intent;
import android.media.projection.MediaProjectionManager;
import androidx.activity.result.ActivityResult;
import androidx.core.content.ContextCompat;

import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ScreenShare")
public class ScreenSharePlugin extends Plugin {

    @PluginMethod
    public void start(PluginCall call) {
        MediaProjectionManager manager =
            (MediaProjectionManager) getContext()
                .getSystemService(Activity.MEDIA_PROJECTION_SERVICE);

        startActivityForResult(
            call,
            manager.createScreenCaptureIntent(),
            "screenPermissionResult"
        );
    }

    @ActivityCallback
    private void screenPermissionResult(PluginCall call, ActivityResult result) {
        if (call == null) return;

        if (result.getResultCode() != Activity.RESULT_OK ||
            result.getData() == null) {
            call.reject("Screen sharing permission denied");
            return;
        }

        Intent service = new Intent(getContext(), ScreenShareService.class);
        service.putExtra("resultCode", result.getResultCode());
        service.putExtra("resultData", result.getData());

        try {
            ContextCompat.startForegroundService(getContext(), service);
            call.resolve();
        } catch (Exception error) {
            call.reject("Could not start screen sharing service", error);
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Intent service = new Intent(getContext(), ScreenShareService.class);
        getContext().stopService(service);
        call.resolve();
    }
}
