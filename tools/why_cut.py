"""오려 낸 그림 둘을 화면용으로 줄인다. 흰 접시는 흰 바탕과 섞여 뒤쪽이 빠지므로 바깥 둘레를 볼록하게 메운다. → media/meat.webp, hand.webp"""
import cv2, numpy as np, pathlib
R = pathlib.Path(__file__).parent/"raw/why"; rd = lambda p: cv2.imdecode(np.fromfile(p, np.uint8), cv2.IMREAD_UNCHANGED)
for n, w in (("meat", 620), ("hand", 640)):
    im = rd(R/f"cut/{n}-a.png").astype(np.float32)
    src = rd(R/f"{n}.png")[..., :3]; c = im[..., :3].astype(np.uint8); m = (im[..., 3] > 250).astype(np.uint8); r = cv2.matchTemplate(src, c, cv2.TM_SQDIFF, mask=cv2.merge([m, m, m])); _, _, (x, y), _ = cv2.minMaxLoc(r)   # 오린 자리 찾기
    if n == "meat":
        h, W = m.shape; pts = np.argwhere(im[..., 3] > 128)[:, ::-1].astype(np.int32); hull = cv2.convexHull(pts); big = np.zeros((h*4, W*4), np.uint8); cv2.fillPoly(big, [hull*4], 255); a = cv2.resize(big, (W, h), interpolation=cv2.INTER_AREA)
        im = np.dstack([src[y:y+h, x:x+W], a]).astype(np.float32)
    else:                                   # 소매는 소맷부리 솔기에서 잘라 화면 어디에 놓아도 끊겨 보이지 않게 한다
        H, W = m.shape; big = np.zeros((H*4, W*4), np.uint8); cv2.fillPoly(big, [(np.array([[64, 380], [80, 440], [110, 555], [148, 655], [900, 900], [900, 0], [64, 0]]) - [x, y]).astype(np.int32)*4], 255); im[..., 3] *= cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA)/255.; xs = np.where(im[..., 3].max(0) > 40)[0]; ys = np.where(im[..., 3].max(1) > 40)[0]; im = im[ys[0]:ys[-1]+1, xs[0]:xs[-1]+1]; print("손", im.shape)
    g = im[..., :3].mean(2, keepdims=True); im[..., :3] = g + (im[..., :3] - g) * .78   # 청자색 화면에 맞게 색을 조금 가라앉힌다
    cv2.imencode(".webp", cv2.resize(im, (w, int(im.shape[0]*w/im.shape[1])), interpolation=cv2.INTER_AREA).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])[1].tofile(R/f"../../../media/{n}.webp")
