import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

@Injectable({ providedIn: 'root' })
export class CameraService {
    /** Ouvre la caméra et retourne une photo compressée en base64 (data URL). */
    async takePhoto(): Promise<string> {
        const photo = await Camera.getPhoto({
            quality: 70,
            allowEditing: false,
            resultType: CameraResultType.DataUrl,
            source: CameraSource.Camera,
            width: 400,
        });
        return this.compress(photo.dataUrl ?? '');
    }

    /** Réduit l'image à 300 px max pour rester léger dans Firestore. */
    private compress(dataUrl: string, max = 300): Promise<string> {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const ratio = Math.min(max / img.width, max / img.height, 1);
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * ratio);
                canvas.height = Math.round(img.height * ratio);
                canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
            img.onerror = () => resolve(dataUrl);
            img.src = dataUrl;
        });
    }
}