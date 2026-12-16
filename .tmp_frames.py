import cv2
from pathlib import Path

video = cv2.VideoCapture(r"C:/Users/a/AppData/Local/Temp/codebuddy-dropped-files/94bf9d87-53a4-4f00-a914-ad49cb175e23/937d0c0b8ca4e13b84796f3c44d319f1.mp4")
fps = video.get(cv2.CAP_PROP_FPS)
count = int(video.get(cv2.CAP_PROP_FRAME_COUNT))
print(f"fps={fps} frames={count} duration={count/fps if fps else 0:.1f}")
out = Path(r"e:/wechat-online/.tmp-frames")
out.mkdir(exist_ok=True)
for i, t in enumerate([0.05, 0.2, 0.4, 0.6, 0.8]):
    video.set(cv2.CAP_PROP_POS_FRAMES, int(count * t))
    ok, frame = video.read()
    if ok:
        cv2.imwrite(str(out / f"frame-{i}.png"), frame)
video.release()
