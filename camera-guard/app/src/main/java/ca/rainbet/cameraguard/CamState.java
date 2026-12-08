package ca.rainbet.cameraguard;

import android.content.Context;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;

/** Turns a camera id into a readable name such as "front camera 1". */
final class CamState {
    private CamState() {
    }

    static String label(Context context, String id) {
        try {
            CameraManager cm = context.getSystemService(CameraManager.class);
            Integer facing = cm.getCameraCharacteristics(id).get(CameraCharacteristics.LENS_FACING);
            String side;
            if (facing == null) {
                side = "camera";
            } else if (facing == CameraCharacteristics.LENS_FACING_FRONT) {
                side = "front camera";
            } else if (facing == CameraCharacteristics.LENS_FACING_BACK) {
                side = "back camera";
            } else {
                side = "external camera";
            }
            return side + " " + id;
        } catch (Exception e) {
            return "camera " + id;
        }
    }
}
