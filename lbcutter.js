"use strict";

window.addEventListener("DOMContentLoaded", () => {
	const incanvas = document.getElementById("incanvas");
	const selectbutton = document.getElementById("selectbutton");
	const outcanvas = document.getElementById("outcanvas");
	const downloadlink = document.getElementById("downloadlink");

	// outcanvas の画像を downloadlink でダウンロードできるようにする
	const setDownload = (fileName, mimeType) => {
		const url = outcanvas.toDataURL(mimeType);
		const outFileNameCandidate = fileName.replace(/(.)(\.[^.]+)$/, "$1-lbcut$2");
		const outFileName = outFileNameCandidate === fileName ? fileName + "-lbcut" : outFileNameCandidate;
		downloadlink.href = url;
		downloadlink.setAttribute("download", outFileName);
	};

	// incanvas の画像を処理し、結果を outcanvas に設定する
	const lbcut = (fileName, mimeType) => {
		const inctx = incanvas.getContext("2d");
		const inData = inctx.getImageData(0, 0, incanvas.width, incanvas.height);
		const maxBlackX = (() => {
			for (let x = 0; x < incanvas.width; x++) {
				for (let y = 0; y < incanvas.height; y++) {
					const idx = (y * inData.width + x) * 4;
					if (inData.data[idx] !== 0 || inData.data[idx + 1] !== 0 || inData.data[idx + 2] !== 0) {
						return x - 1;
					}
				}
			}
			return incanvas.width;
		})();
		if (maxBlackX >= incanvas.width) {
			alert("画像全体が黒です。");
		}
		outcanvas.setAttribute("width", incanvas.width - maxBlackX - 1);
		outcanvas.setAttribute("height", incanvas.height);
		const outctx = outcanvas.getContext("2d");
		outctx.globalCompositeOperation = "copy";
		outctx.drawImage(incanvas, maxBlackX + 1, 0, outcanvas.width, outcanvas.height, 0, 0, outcanvas.width, outcanvas.height);
		setDownload(fileName, mimeType);
	};

	// 選択された画像を読み込んで incanvas に設定し、処理を行う
	const lbcutImage = (imageFile) => {
		const img = document.createElement("img");
		const fileUrl = URL.createObjectURL(imageFile);
		img.onload = () => {
			URL.revokeObjectURL(fileUrl);
			incanvas.setAttribute("width", img.width);
			incanvas.setAttribute("height", img.height);
			const ctx = incanvas.getContext("2d");
			ctx.globalCompositeOperation = "copy";
			ctx.drawImage(img, 0, 0);
			lbcut(imageFile.name, imageFile.type);
		};
		img.onerror = () => {
			URL.revokeObjectURL(fileUrl);
			alert("ファイルの読み込みに失敗しました。");
		};
		img.src = fileUrl;
	};

	// 画像ファイルを選択する
	selectbutton.addEventListener("click", () => {
		const input = document.createElement("input");
		input.setAttribute("type", "file");
		input.setAttribute("accept", "image/*");
		input.onchange = () => {
			const file = input.files[0];
			if (!file) return;
			lbcutImage(file);
		};
		input.click();
	});

	// 初期状態でもダウンロードリンクが使えるようにする
	setDownload("default.png", "image/png");
});
