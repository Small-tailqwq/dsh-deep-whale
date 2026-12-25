window.__ModuleLoader__.load({
	id: "@smalltailqwq/dsh-client-ui-skin-maid-atelier",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		//#region ../shared/panel-page-state.ts
		const states = /* @__PURE__ */ new WeakMap();
		/** Project official navigation state without inspecting the rendered page tree. */
		function installPanelPageState(ctx, body, attribute) {
			let attributes = states.get(body);
			if (!attributes) states.set(body, attributes = /* @__PURE__ */ new Map());
			let state = attributes.get(attribute);
			if (!state) attributes.set(attribute, state = {
				original: body.getAttribute(attribute),
				owners: /* @__PURE__ */ new Map()
			});
			const owned = state;
			const owner = Symbol(attribute);
			owned.owners.set(owner, false);
			let unsubscribe;
			const render = () => {
				const active = [...owned.owners.values()].at(-1);
				if (body.hasAttribute(attribute) !== active) body.toggleAttribute(attribute, active);
			};
			ctx.effect(() => () => {
				unsubscribe?.();
				const applied = [...owned.owners.values()].at(-1) ? "" : null;
				owned.owners.delete(owner);
				if (owned.owners.size) return render();
				attributes.delete(attribute);
				if (!attributes.size) states.delete(body);
				if (body.getAttribute(attribute) !== applied) return;
				if (owned.original === null) body.removeAttribute(attribute);
				else body.setAttribute(attribute, owned.original);
			}, "skin: official panel state");
			const sync = () => {
				owned.owners.set(owner, ctx.layout.panelInfo.getSnapshot().activePanelId !== null);
				render();
			};
			unsubscribe = ctx.layout.panelInfo.subscribe(sync);
			sync();
		}
		//#endregion
		//#region ../shared/turn-rail.ts
		/**
		* Find the turn-navigation wrapper for a transcript (`[data-chat-flow]`).
		*
		* The host renders `rail?, [data-chat-aside], root > scroll > flow` inside one
		* chat frame. The rail mounts late and only for two or more turns, and the
		* aside layer sits between it and the root, so the root's adjacent sibling is
		* not the rail: look back for the sibling that owns the navigation itself.
		*/
		function findTurnRail(flow) {
			let candidate = flow.parentElement?.parentElement?.previousElementSibling ?? null;
			while (candidate !== null) {
				if (!candidate.hasAttribute("data-chat-aside") && [...candidate.children].some((child) => child.localName === "nav")) return candidate;
				candidate = candidate.previousElementSibling;
			}
			return null;
		}
		//#endregion
		//#region ../shared/skin-slots.mts
		/** Slot names shared by both client bundles and the host compatibility check. */
		const HEADLINE_SLOT = "conversation.hero.headline";
		const INPUT_OVERLAY_SLOT = "conversation.input.overlay";
		//#endregion
		//#region src/client/asset-url.ts
		/** Resolve against the host base, including reverse-proxy mounts and dsh-app desktop forwarding. */
		function skinAssetUrl(file) {
			return new URL(`skin-assets/maid-atelier/${file}`, document.baseURI).href;
		}
		//#endregion
		//#region src/client/art.ts
		/**
		* Generated sidebar and ornamental raster assets. The full-viewport day and
		* night backgrounds are generated separately from the source PNG files.
		*/
		const MAID_ATELIER_CHIBI = skinAssetUrl("405917afdb68d725624bbf7e4f1619a35fc4004039b7d553c5528ca5f65308d3.webp");
		const MAID_ATELIER_BOW_CLEAN = skinAssetUrl("dcf64a43ad6b9e71c24c91fb9b1d7fe8af534497fd421213472bea96e6bc04b5.webp");
		/** Raster porcelain-and-filigree plate for the live new-session control. */
		const MAID_ATELIER_NEW_SESSION = skinAssetUrl("a824700f78dc5b474b8eb258220aaa92120894adc988f63ef0870be6f1514081.webp");
		/** Raster lower-sidebar panel framing the live Plan control. */
		/** Hollow raster frame laid over the live composer controls. */
		/** Transparent U-shaped lace-and-bow ornament above the live Plan button. */
		const MAID_ATELIER_SIDEBAR_SWAG = skinAssetUrl("9ebb0c9e840f5f66fdc0f8ecdb53da2108c92c811381486e487180822255255f.webp");
		/** Continuous navy, gold, and lace strip for the global top edge. */
		const MAID_ATELIER_TOP_TRIM_TILE = skinAssetUrl("e49115f3942ea5c5034c81016c61944b5261c8ea410318cb0419b445c990b063.webp");
		/** Raster whale crop used as the skin favicon. */
		//#endregion
		//#region src/client/background-art.generated.ts
		/**
		* Generated palace backdrops and independent character layers. Run
		* `pnpm run generate:backgrounds` after replacing any source PNG.
		*/
		const MAID_ATELIER_PALACE_LIGHT = skinAssetUrl("52e7dce6993e3f955c3fbb2875885e7ab60fb38ca89adb15d977c7a85d58c073.webp");
		const MAID_ATELIER_PALACE_DARK = skinAssetUrl("ae6917bb1aafa71e6a10cfcaa1289f13e265aa7f32d3fb7c1988004bf50f8983.webp");
		const MAID_ATELIER_MAID_LEFT = skinAssetUrl("6e6ed67ef540d7c1d165efdaef415b1a35bad460972b36e8d0f364925db3afb9.webp");
		const MAID_ATELIER_MAID_RIGHT = skinAssetUrl("cf02a3c2a32dfe53a55c6c1f7f19cd2e4c9313d2af0a70c9554add11bbd4d1f5.webp");
		//#endregion
		//#region src/client/composer-art.generated.ts
		/**
		* Generated composer chrome artwork shipped in the skin package.
		*/
		const MAID_ATELIER_COMPOSER_FRAME_SHELL = skinAssetUrl("cbc563ce4d9d0c299eda0acce30ba34b811cc4ac6d4abcf0e2ea066e69278ff5.webp");
		const MAID_ATELIER_COMPOSER_RIBBON_LEFT_CAP = skinAssetUrl("70152698b4ffa11ce3d5ebb11373cb86222a68971222baf917f45f7ae2da9ef4.webp");
		const MAID_ATELIER_COMPOSER_RIBBON_LEFT_FILL = skinAssetUrl("3d7e6d87938275bb735ecf980c2bbc3392893131e3b5aa594cf96f98cb00703e.webp");
		const MAID_ATELIER_COMPOSER_RIBBON_RIGHT_FILL = skinAssetUrl("55f08096101b735ac656bcc4776dac8fb225f4b43bbc35b82aeda2cb33218355.webp");
		const MAID_ATELIER_COMPOSER_RIBBON_RIGHT_CAP = skinAssetUrl("944d281c6d6bb8e3b92ef682b95e107093bb8c4ba2c63e247dd615750d613ed1.webp");
		const MAID_ATELIER_COMPOSER_LACE_TILE = skinAssetUrl("2789906568a926c4cf8c4a5639b1566e0eaf55ab947756839bdfd6a8d6354d92.png");
		//#endregion
		//#region src/client/vision-art.generated.ts
		/**
		* Generated V4 Flash Vision character layer. Rebuild from the committed WebP asset.
		*/
		const MAID_ATELIER_MAID_RIGHT_VISION = skinAssetUrl("db8f4706f60219ca845bbdf0dc06729de5c9db1fbbf204433d74bc17db1b571f.webp");
		//#endregion
		//#region src/client/chrome-art.generated.ts
		/**
		* Generated viewport chrome artwork. Run
		* `pnpm run generate:backgrounds` after replacing either source PNG.
		*/
		const MAID_ATELIER_BOTTOM_TRIM_TILE = skinAssetUrl("47072d2d652f09e857dbc8555ff5c1917c926ef5d4581641f7018b1607c42fda.webp");
		const MAID_ATELIER_BOTTOM_CREST = skinAssetUrl("24f2fb04ce2d38574a3817f6d675b8c1ee5d9322588eec651271f67aabfcb48d.webp");
		const MAID_ATELIER_SIDEBAR_CORNER = skinAssetUrl("9383665a1c97c78f5ea0099fbd0e1b4877df6e61f5d08b60cd34682a51f1cd1b.webp");
		const MAID_ATELIER_SETTINGS_FRAME = skinAssetUrl("abdcdb4d1a9622560fd8db484cc7b1ad713bc10084a7a98acac318caa1fbf9ac.webp");
		//#endregion
		//#region src/client/workspace-art.generated.ts
		/**
		* Generated workspace navigation artwork. Run
		* `pnpm run generate:backgrounds` after replacing either source PNG.
		*/
		const MAID_ATELIER_WORKSPACE_SHIELD = skinAssetUrl("b59aa9d4ecfbbae6e62d872c964bce8ec870ed500e7cbc7a7f02bbdd0b93e87e.webp");
		const MAID_ATELIER_WORKSPACE_RIBBON = skinAssetUrl("e2b04c3eca1871c5e73417674582a09b13de60119ca9bb9c112317232c5049fa.webp");
		//#endregion
		//#region src/client/titlebar-brand.ts
		/**
		* Whale-free DeepSeek Harness wordmark for the frameless title bar.
		* Extracted from the official BrandWordmark (ui-primitives): the whale clip
		* group is dropped and the viewBox is re-cropped to the letterforms and the
		* HARNESS badge. Ink rides currentColor; the badge text knocks out in
		* --dsw-alias-label-primary-inverted, exactly like the sidebar brand.
		*/
		const MAID_ATELIER_TITLEBAR_BRAND = `<svg viewBox="26 4.2 155.6 17.6" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M68.416 18.2447H67.0501V16.1272H68.416C69.2619 16.1272 70.1166 15.9163 70.6671 15.3304C71.2181 14.7444 71.426 13.8455 71.426 12.9471C71.426 12.0487 71.2268 11.1498 70.6671 10.5643C70.1083 9.97831 69.2619 9.76744 68.416 9.76744C67.5701 9.76744 66.7154 9.97831 66.1639 10.5643C65.6129 11.1503 65.4049 12.0487 65.4049 12.9471V21.6435H63.009V7.6582H65.4049V8.54883H65.8442C65.8918 8.49393 65.9394 8.44728 65.9875 8.40064C66.5871 7.85353 67.5049 7.6582 68.4072 7.6582C69.8212 7.6582 71.2341 8.00998 72.1607 8.98662C73.0868 9.96325 73.4143 11.4632 73.4143 12.9558C73.4143 14.4485 73.0785 15.9406 72.1607 16.925C71.2424 17.9094 69.8212 18.2457 68.416 18.2457V18.2447Z" fill="currentColor"/> <path d="M31.9551 8.03497H33.3204V10.1525H31.9551C31.1087 10.1525 30.2545 10.3633 29.7035 10.9493C29.1525 11.5353 28.945 12.4342 28.945 13.3326C28.945 14.231 29.1447 15.1294 29.7035 15.7154C30.2623 16.3014 31.1087 16.5122 31.9551 16.5122C32.8015 16.5122 33.6562 16.3014 34.2072 15.7154C34.7582 15.1294 34.9657 14.231 34.9657 13.3326V4.62842H37.3611V18.6219H34.9657V17.7313H34.5264C34.4783 17.7857 34.4307 17.8329 34.3826 17.8795C33.7835 18.4261 32.8652 18.6219 31.9629 18.6219C30.5494 18.6219 29.136 18.2707 28.2099 17.294C27.2838 16.3174 26.9563 14.817 26.9563 13.3248C26.9563 11.8327 27.2916 10.34 28.2099 9.35561C29.136 8.37898 30.5494 8.03497 31.9551 8.03497Z" fill="currentColor"/> <path d="M49.3786 13.1431V13.9948H42.9984V12.2996H47.2305C47.1348 11.6825 46.9113 11.1043 46.5119 10.682C45.9371 10.0727 45.0503 9.85409 44.1723 9.85409C43.2943 9.85409 42.4076 10.0727 41.8328 10.682C41.258 11.2913 41.05 12.2213 41.05 13.1435C41.05 14.0658 41.2575 15.003 41.8328 15.6046C42.4076 16.2061 43.2939 16.433 44.1723 16.433C45.0508 16.433 45.9371 16.2143 46.5119 15.6046C46.5916 15.5186 46.6635 15.4248 46.7354 15.331H49.0992C48.8918 16.0657 48.5643 16.7299 48.0691 17.2454C47.111 18.2531 45.6339 18.6205 44.1723 18.6205C42.7108 18.6205 41.2337 18.2609 40.2755 17.2454C39.3174 16.2299 38.9661 14.6828 38.9661 13.1435C38.9661 11.6043 39.3096 10.0494 40.2755 9.04168C41.242 8.03396 42.7108 7.66663 44.1723 7.66663C45.6339 7.66663 47.111 8.02618 48.0691 9.04168C49.0351 10.0572 49.3786 11.6043 49.3786 13.1435V13.1431Z" fill="currentColor"/> <path d="M61.4045 13.1431V13.9948H55.0243V12.2996H59.2564C59.1602 11.6825 58.9372 11.1043 58.5378 10.682C57.963 10.0727 57.0762 9.85409 56.1982 9.85409C55.3202 9.85409 54.4335 10.0727 53.8587 10.682C53.2839 11.2913 53.0759 12.2213 53.0759 13.1435C53.0759 14.0658 53.2834 15.003 53.8587 15.6046C54.4335 16.2061 55.3202 16.433 56.1982 16.433C57.0762 16.433 57.963 16.2143 58.5378 15.6046C58.6179 15.5186 58.6894 15.4248 58.7608 15.331H61.1251C60.9171 16.0657 60.5897 16.7299 60.0945 17.2454C59.1364 18.2531 57.6593 18.6205 56.1982 18.6205C54.7372 18.6205 53.2596 18.2609 52.3014 17.2454C51.3432 16.2299 50.9919 14.6828 50.9919 13.1435C50.9919 11.6043 51.3355 10.0494 52.3014 9.04168C53.2678 8.03396 54.7367 7.66663 56.1982 7.66663C57.6598 7.66663 59.1364 8.02618 60.0945 9.04168C61.061 10.0572 61.4045 11.6043 61.4045 13.1435V13.1431Z" fill="currentColor"/> <path d="M80.242 18.6214C81.7035 18.6214 83.1801 18.4105 84.1383 17.809C85.0965 17.2075 85.4482 16.2931 85.4482 15.3869C85.4482 14.4807 85.1042 13.5585 84.1383 12.9647C83.1801 12.371 81.703 12.1518 80.242 12.1518C79.6186 12.1518 79.0438 12.0658 78.6366 11.8394C78.2294 11.6047 78.0778 11.2534 78.0778 10.9017C78.0778 10.5499 78.2216 10.1908 78.6366 9.9639C79.0438 9.72921 79.6749 9.65147 80.2973 9.65147C80.9198 9.65147 81.5509 9.73747 81.9591 9.9639C82.3663 10.1986 82.5179 10.5499 82.5179 10.9017H84.9531C84.9531 9.99499 84.6421 9.07327 83.7719 8.47951C82.9017 7.88576 81.5679 7.66663 80.2424 7.66663C78.9169 7.66663 77.5837 7.8775 76.713 8.47951C75.8427 9.08104 75.5308 9.99499 75.5308 10.9017C75.5308 11.8083 75.8423 12.73 76.713 13.3238C77.5832 13.9176 78.9165 14.1367 80.2424 14.1367C80.929 14.1367 81.688 14.2227 82.1428 14.4491C82.5985 14.676 82.7579 15.0351 82.7579 15.3869C82.7579 15.7387 82.5985 16.0977 82.1428 16.3246C81.688 16.5511 80.9931 16.6371 80.3066 16.6371C79.62 16.6371 78.9169 16.5511 78.4694 16.3246C78.0224 16.0982 77.8543 15.7387 77.8543 15.3869H75.0435C75.0435 16.2935 75.3865 17.2153 76.3534 17.809C77.3194 18.4028 78.7809 18.6214 80.2424 18.6214H80.242Z" fill="currentColor"/> <path d="M97.4733 13.1431V13.9948H91.0932V12.2996H95.3252C95.23 11.6825 95.006 11.1043 94.6071 10.682C94.0313 10.0727 93.1456 9.85409 92.2666 9.85409C91.3876 9.85409 90.5018 10.0727 89.927 10.682C89.3522 11.2913 89.1452 12.2213 89.1452 13.1435C89.1452 14.0658 89.3522 15.003 89.927 15.6046C90.5018 16.2061 91.3886 16.433 92.2666 16.433C93.1446 16.433 94.0313 16.2143 94.6071 15.6046C94.6863 15.5186 94.7587 15.4248 94.8301 15.331H97.1935C96.9855 16.0657 96.6585 16.7299 96.1639 17.2454C95.2057 18.2531 93.7281 18.6205 92.2666 18.6205C90.805 18.6205 89.3284 18.2609 88.3703 17.2454C87.4121 16.2299 87.0613 14.6828 87.0613 13.1435C87.0613 11.6043 87.4043 10.0494 88.3703 9.04168C89.3367 8.03396 90.806 7.66663 92.2666 7.66663C93.7272 7.66663 95.2057 8.02618 96.1639 9.04168C97.1298 10.0572 97.4729 11.6043 97.4729 13.1435L97.4733 13.1431Z" fill="currentColor"/> <path d="M109.499 13.1431V13.9948H103.119V12.2996H107.351C107.256 11.6825 107.032 11.1043 106.632 10.682C106.057 10.0727 105.172 9.85409 104.293 9.85409C103.414 9.85409 102.528 10.0727 101.953 10.682C101.378 11.2913 101.17 12.2213 101.17 13.1435C101.17 14.0658 101.378 15.003 101.953 15.6046C102.528 16.2061 103.415 16.433 104.293 16.433C105.171 16.433 106.057 16.2143 106.632 15.6046C106.712 15.5186 106.784 15.4248 106.856 15.331H109.22C109.012 16.0657 108.685 16.7299 108.19 17.2454C107.231 18.2531 105.754 18.6205 104.293 18.6205C102.831 18.6205 101.355 18.2609 100.396 17.2454C99.4382 16.2299 99.0864 14.6828 99.0864 13.1435C99.0864 11.6043 99.4295 10.0494 100.396 9.04168C101.362 8.03396 102.832 7.66663 104.293 7.66663C105.754 7.66663 107.231 8.02618 108.19 9.04168C109.156 10.0572 109.499 11.6043 109.499 13.1435V13.1431Z" fill="currentColor"/> <path d="M113.5 4.62817H111.104V18.6217H113.5V4.62817Z" fill="currentColor"/> <path d="M117.589 12.8154L121.517 18.6208H118.554L114.625 12.8154L118.554 8.15088H121.517L117.589 12.8154Z" fill="currentColor"/> <rect x="129.348" y="5.5" width="52" height="14" rx="2" fill="currentColor"/> <g clipPath="url(#maid-titlebar-brand-clip)"> <path d="M132.848 8.93205H134.08V16.137H132.848V8.93205ZM136.5 8.93205H137.732V16.137H136.5V8.93205ZM133.365 13.024V11.99H137.193V13.024H133.365Z" fill="var(--dsw-alias-label-primary-inverted)"/> <path d="M140.397 14.432L140.672 13.453H143.202L143.532 14.432H140.397ZM140.287 16.137H139.055L141.277 8.93205H142.201L142.146 9.74605L140.947 13.915H140.969L140.287 16.137ZM145.039 16.137H143.741L143.07 13.948L143.081 13.937L141.871 9.74605L141.926 8.93205H142.817L145.039 16.137Z" fill="var(--dsw-alias-label-primary-inverted)"/> <path d="M146.846 8.93205H149.068C149.852 8.93205 150.443 9.11538 150.839 9.48205C151.235 9.84138 151.433 10.3327 151.433 10.956C151.433 11.22 151.396 11.4657 151.323 11.693C151.249 11.9204 151.125 12.1257 150.949 12.309C150.773 12.4924 150.531 12.65 150.223 12.782C149.922 12.9067 149.541 13.0057 149.079 13.079V13.321H146.846V12.639L148.023 12.485C148.631 12.4044 149.09 12.298 149.398 12.166C149.706 12.034 149.915 11.8764 150.025 11.693C150.135 11.5024 150.19 11.2934 150.19 11.066C150.19 10.6994 150.083 10.417 149.871 10.219C149.658 10.021 149.324 9.92205 148.87 9.92205H146.846V8.93205ZM146.395 8.93205H147.627V16.137H146.395V8.93205ZM151.917 16.093V16.137H150.366L149.024 14.322C148.87 14.1094 148.73 13.9407 148.606 13.816C148.481 13.684 148.345 13.5887 148.199 13.53C148.052 13.464 147.872 13.42 147.66 13.398C147.447 13.3687 147.176 13.3504 146.846 13.343V13.145H149.079C149.233 13.211 149.368 13.2844 149.486 13.365C149.61 13.4457 149.735 13.5447 149.86 13.662C149.992 13.7794 150.138 13.937 150.3 14.135L151.917 16.093Z" fill="var(--dsw-alias-label-primary-inverted)"/> <path d="M153.58 9.57005L153.591 8.93205H154.46L157.584 15.51V16.137H156.704L153.58 9.57005ZM158.024 16.137H156.968L156.88 8.93205H158.024V16.137ZM154.24 16.137H153.096V8.93205H154.152L154.24 16.137Z" fill="var(--dsw-alias-label-primary-inverted)"/> <path d="M159.963 8.93205H161.206V16.137H159.963V8.93205ZM160.095 9.96605V8.93205H164.858V9.96605H160.095ZM160.095 16.137V15.103H164.902V16.137H160.095ZM160.095 13.013V11.99H164.374V13.013H160.095Z" fill="var(--dsw-alias-label-primary-inverted)"/> <path d="M169.052 15.257C169.543 15.257 169.895 15.1654 170.108 14.982C170.328 14.7987 170.438 14.5457 170.438 14.223C170.438 14.047 170.405 13.8967 170.339 13.772C170.273 13.6474 170.152 13.5337 169.976 13.431C169.807 13.321 169.558 13.2147 169.228 13.112L168.491 12.881C167.846 12.6757 167.38 12.4044 167.094 12.067C166.808 11.7297 166.665 11.3007 166.665 10.78C166.665 10.428 166.76 10.1017 166.951 9.80105C167.142 9.50038 167.428 9.25838 167.809 9.07505C168.19 8.89172 168.663 8.80005 169.228 8.80005C169.631 8.80005 169.998 8.82938 170.328 8.88805C170.665 8.93938 171.039 9.01638 171.45 9.11905L171.274 10.175C170.834 10.0504 170.442 9.96238 170.097 9.91105C169.76 9.85238 169.463 9.82305 169.206 9.82305C168.737 9.82305 168.403 9.90738 168.205 10.076C168.007 10.2374 167.908 10.439 167.908 10.681C167.908 10.857 167.941 11.0147 168.007 11.154C168.073 11.286 168.19 11.407 168.359 11.517C168.535 11.627 168.784 11.7334 169.107 11.836L169.866 12.078C170.526 12.276 170.995 12.5327 171.274 12.848C171.553 13.156 171.692 13.585 171.692 14.135C171.692 14.5604 171.589 14.9344 171.384 15.257C171.179 15.5797 170.878 15.8327 170.482 16.016C170.093 16.1994 169.609 16.291 169.03 16.291C168.627 16.291 168.212 16.247 167.787 16.159C167.362 16.071 166.9 15.9427 166.401 15.774L166.665 14.718C167.156 14.894 167.6 15.0297 167.996 15.125C168.399 15.213 168.751 15.257 169.052 15.257Z" fill="var(--dsw-alias-label-primary-inverted)"/> <path d="M175.809 15.257C176.3 15.257 176.652 15.1654 176.865 14.982C177.085 14.7987 177.195 14.5457 177.195 14.223C177.195 14.047 177.162 13.8967 177.096 13.772C177.03 13.6474 176.909 13.5337 176.733 13.431C176.564 13.321 176.315 13.2147 175.985 13.112L175.248 12.881C174.603 12.6757 174.137 12.4044 173.851 12.067C173.565 11.7297 173.422 11.3007 173.422 10.78C173.422 10.428 173.517 10.1017 173.708 9.80105C173.899 9.50038 174.185 9.25838 174.566 9.07505C174.947 8.89172 175.42 8.80005 175.985 8.80005C176.388 8.80005 176.755 8.82938 177.085 8.88805C177.422 8.93938 177.796 9.01638 178.207 9.11905L178.031 10.175C177.591 10.0504 177.199 9.96238 176.854 9.91105C176.517 9.85238 176.22 9.82305 175.963 9.82305C175.494 9.82305 175.16 9.90738 174.962 10.076C174.764 10.2374 174.665 10.439 174.665 10.681C174.665 10.857 174.698 11.0147 174.764 11.154C174.83 11.286 174.947 11.407 175.116 11.517C175.292 11.627 175.541 11.7334 175.864 11.836L176.623 12.078C177.283 12.276 177.752 12.5327 178.031 12.848C178.31 13.156 178.449 13.585 178.449 14.135C178.449 14.5604 178.346 14.9344 178.141 15.257C177.936 15.5797 177.635 15.8327 177.239 16.016C176.85 16.1994 176.366 16.291 175.787 16.291C175.384 16.291 174.969 16.247 174.544 16.159C174.119 16.071 173.657 15.9427 173.158 15.774L173.422 14.718C173.913 14.894 174.357 15.0297 174.753 15.125C175.156 15.213 175.508 15.257 175.809 15.257Z" fill="var(--dsw-alias-label-primary-inverted)"/> </g> <defs> <clipPath id="maid-titlebar-brand-clip"> <rect width="46" height="14" fill="white" transform="translate(132.348 5.5)"/> </clipPath> </defs></svg>`;
		//#endregion
		//#region src/client/composer-phase.ts
		/**
		* Conversation phase for the composer visibility modes.
		*
		* The main conversation carries its phase on the ConversationMainPanel root
		* (`data-phase`). Embedded conversations — the subagent sidebar chat and the
		* Forge review pane — render ConversationContent alone, whose own
		* `data-content-phase` is the only phase marker. They join the visibility
		* modes only while the `composerEmbedded` setting projects
		* `data-maid-composer-embedded="on"` on <html>.
		*/
		const SCROLLPORT_SELECTOR$2 = "[data-conversation-scroll]";
		const CONTENT_SELECTOR = "[data-conversation-content]";
		const EMBEDDED_ATTRIBUTE = "data-maid-composer-embedded";
		/** The nearest `[data-phase]` ancestor that owns its scrollport. */
		function phaseRootOf(element) {
			let candidate = element.closest("[data-phase]");
			while (candidate !== null) {
				if (candidate.querySelector(SCROLLPORT_SELECTOR$2)?.closest("[data-phase]") === candidate) return candidate;
				candidate = candidate.parentElement?.closest("[data-phase]") ?? null;
			}
			return null;
		}
		/** The nearest conversation content instance that owns its scrollport. */
		function contentRootOf(element) {
			const content = element.closest(CONTENT_SELECTOR);
			if (content === null) return null;
			return content.querySelector(SCROLLPORT_SELECTOR$2)?.closest(CONTENT_SELECTOR) === content ? content : null;
		}
		function embeddedEnabled(element) {
			return element.ownerDocument.documentElement.getAttribute(EMBEDDED_ATTRIBUTE) === "on";
		}
		/** 'hero' | 'active' | 'settling' for a composer the visibility modes may drive. */
		function conversationPhaseOf(element) {
			const root = phaseRootOf(element);
			if (root !== null) return root.dataset.phase;
			if (!embeddedEnabled(element)) return void 0;
			return contentRootOf(element)?.dataset.contentPhase;
		}
		/** True when `element` is the root whose phase attribute decides its seats. */
		function isConversationPhaseRoot(element) {
			return phaseRootOf(element) === element || contentRootOf(element) === element;
		}
		//#endregion
		//#region src/client/composer-capsule.ts
		/**
		* Empty-state composer capsule: when the skin setting 'composerVisibility' is
		* 'capsule', an empty, unfocused active composer collapses into a compact
		* pill ("✎ 给智能体发消息"); clicking the pill focuses the editor to
		* expand it, typing keeps it expanded, and any open popover (model picker,
		* mode list, attachments) keeps it expanded too. Ported from the PR #42 idea
		* but attribute-driven instead of document-level :has(): the module owns the
		* 'data-maid-composer-capsule' seat attribute and the stylesheet reacts to
		* it, so typing never re-evaluates a document-wide selector.
		*
		* The fold/unfold layout swap is instant; the only animated properties are
		* compositor-friendly transform/opacity keyframes (see the stylesheet), so
		* state flips never reflow the transcript. Clicking content bound to the
		* composer area (todo, queue messages, goal progress) is ignored — focus is
		* stolen only for clicks landing on the pill card itself.
		*/
		const SEAT_SELECTOR$2 = "[data-composer-seat]";
		const SCROLLPORT_SELECTOR$1 = "[data-conversation-scroll]";
		const CHAT_FLOW_SELECTOR$1 = "[data-chat-flow]";
		const CARD_SELECTOR = "[data-composer-card]:not([class*='cardWorkspaceTrigger'])";
		const INPUT_SELECTOR$1 = "[data-composer-input]";
		const MODE_ATTRIBUTE$1 = "data-maid-composer-mode";
		const CAPSULE_ATTRIBUTE = "data-maid-composer-capsule";
		const EXPANDING_ATTRIBUTE = "data-maid-composer-expanding";
		const MENU_OPEN_SELECTOR = "[aria-expanded='true']";
		const POPOVER_SELECTOR = [
			"[role=\"menu\"]",
			"[role=\"listbox\"]",
			"[role=\"dialog\"]",
			"[aria-modal=\"true\"]",
			"[data-radix-popper-content-wrapper]",
			"[data-floating-ui-portal]"
		].join(",");
		const EXPAND_LIFETIME_MS = 280;
		const HIGH_CHURN_SELECTOR = ".xterm";
		const ownershipByDocument$1 = /* @__PURE__ */ new WeakMap();
		function belongsToHighChurnSubtree(node) {
			if (node instanceof Element) return node.matches(HIGH_CHURN_SELECTOR) || node.closest(HIGH_CHURN_SELECTOR) !== null;
			return (node.parentElement?.closest(HIGH_CHURN_SELECTOR) ?? null) !== null;
		}
		/**
		* @param body - skin owning element (document.body) used to reach the
		* document; the mode attribute lives on documentElement.
		*/
		function installMaidComposerCapsule(body) {
			const doc = body.ownerDocument;
			const token = Symbol("maid-composer-capsule");
			const ownership = ownershipByDocument$1.get(doc) ?? {
				token,
				originals: /* @__PURE__ */ new Map()
			};
			ownership.token = token;
			ownershipByDocument$1.set(doc, ownership);
			const current = () => ownership.token === token;
			const remember = (seat) => {
				if (ownership.originals.has(seat)) return;
				ownership.originals.set(seat, {
					capsule: seat.getAttribute(CAPSULE_ATTRIBUTE),
					expanding: seat.getAttribute(EXPANDING_ATTRIBUTE)
				});
			};
			const write = (seat, attribute, value) => {
				if (!current()) return;
				remember(seat);
				if (value === null) seat.removeAttribute(attribute);
				else seat.setAttribute(attribute, value);
			};
			const restoreAttribute = (seat, attribute) => {
				if (!current()) return;
				const snapshot = ownership.originals.get(seat);
				if (snapshot === void 0) return;
				const value = attribute === CAPSULE_ATTRIBUTE ? snapshot.capsule : snapshot.expanding;
				if (value === null) seat.removeAttribute(attribute);
				else seat.setAttribute(attribute, value);
			};
			const restoreSeat = (seat, snapshot) => {
				if (snapshot.capsule === null) seat.removeAttribute(CAPSULE_ATTRIBUTE);
				else seat.setAttribute(CAPSULE_ATTRIBUTE, snapshot.capsule);
				if (snapshot.expanding === null) seat.removeAttribute(EXPANDING_ATTRIBUTE);
				else seat.setAttribute(EXPANDING_ATTRIBUTE, snapshot.expanding);
			};
			const timers = /* @__PURE__ */ new Set();
			const wasCapsule = /* @__PURE__ */ new WeakMap();
			const interacted = /* @__PURE__ */ new WeakMap();
			const schedule = (callback, delay) => {
				const timer = setTimeout(() => {
					timers.delete(timer);
					callback();
				}, delay);
				timers.add(timer);
			};
			const capsuleMode = () => doc.documentElement.getAttribute(MODE_ATTRIBUTE$1) === "capsule";
			const synchronize = () => {
				if (!current()) return;
				const active = capsuleMode();
				doc.querySelectorAll(SEAT_SELECTOR$2).forEach((seat) => {
					const phase = conversationPhaseOf(seat);
					const scrollport = seat.closest(SCROLLPORT_SELECTOR$1);
					const pending = () => {
						remember(seat);
						restoreAttribute(seat, CAPSULE_ATTRIBUTE);
						restoreAttribute(seat, EXPANDING_ATTRIBUTE);
					};
					if (!active || phase !== "active" || scrollport === null || scrollport.querySelector(CHAT_FLOW_SELECTOR$1) === null) {
						wasCapsule.set(seat, false);
						pending();
						return;
					}
					const card = seat.querySelector(CARD_SELECTOR);
					const input = card?.querySelector(INPUT_SELECTOR$1) ?? null;
					if (card === null || input === null) {
						wasCapsule.set(seat, false);
						pending();
						return;
					}
					const empty = (input.textContent ?? "").trim() === "";
					const focused = card.contains(doc.activeElement);
					const menuOpen = card.querySelector(MENU_OPEN_SELECTOR) !== null;
					const next = empty && !focused && !menuOpen && interacted.get(seat) !== true;
					const previous = wasCapsule.get(seat) === true;
					wasCapsule.set(seat, next);
					if (next) {
						write(seat, CAPSULE_ATTRIBUTE, "");
						restoreAttribute(seat, EXPANDING_ATTRIBUTE);
						return;
					}
					restoreAttribute(seat, CAPSULE_ATTRIBUTE);
					if (previous) {
						write(seat, EXPANDING_ATTRIBUTE, "");
						schedule(() => {
							restoreAttribute(seat, EXPANDING_ATTRIBUTE);
						}, EXPAND_LIFETIME_MS);
					} else restoreAttribute(seat, EXPANDING_ATTRIBUTE);
				});
			};
			const onPointerDown = (event) => {
				if (!current()) return;
				const target = event.target;
				if (!(target instanceof Element)) return;
				const card = target.closest(CARD_SELECTOR);
				if (card !== null) {
					const seat = card.closest(SEAT_SELECTOR$2);
					if (seat !== null) interacted.set(seat, true);
					return;
				}
				if (target.closest(SEAT_SELECTOR$2) !== null || target.closest(POPOVER_SELECTOR) !== null) return;
				doc.querySelectorAll(SEAT_SELECTOR$2).forEach((seat) => {
					interacted.set(seat, false);
				});
				synchronize();
			};
			const onFocusIn = (event) => {
				if (!current()) return;
				const target = event.target;
				if (!(target instanceof Element)) return;
				const seat = target.closest(SEAT_SELECTOR$2);
				if (seat === null) return;
				interacted.set(seat, true);
				synchronize();
			};
			const onFocusOut = (event) => {
				if (!current()) return;
				const target = event.target;
				if (!(target instanceof Element) || target.closest(SEAT_SELECTOR$2) === null) return;
				queueMicrotask(synchronize);
			};
			const onInput = (event) => {
				if (!current()) return;
				const target = event.target;
				if (!(target instanceof Element)) return;
				const seat = target.closest(SEAT_SELECTOR$2);
				if (seat === null) return;
				interacted.set(seat, true);
				synchronize();
			};
			const onClick = (event) => {
				if (!current()) return;
				const target = event.target;
				if (!(target instanceof Element)) return;
				const card = target.closest(CARD_SELECTOR);
				if (card === null) return;
				const seat = card.closest(SEAT_SELECTOR$2);
				if (seat === null || !seat.hasAttribute(CAPSULE_ATTRIBUTE)) return;
				const input = card.querySelector(INPUT_SELECTOR$1);
				if (input === null || card.contains(doc.activeElement)) return;
				interacted.set(seat, true);
				restoreAttribute(seat, CAPSULE_ATTRIBUTE);
				input.focus({ preventScroll: true });
			};
			const touchComposerMutation = (record) => {
				if (record.type === "attributes") {
					const element = record.target instanceof Element ? record.target : void 0;
					if (record.attributeName === "data-phase" || record.attributeName === "data-content-phase") return element !== void 0 && isConversationPhaseRoot(element);
					return element?.closest(SEAT_SELECTOR$2) !== null;
				}
				if (belongsToHighChurnSubtree(record.target)) return false;
				if (record.target instanceof Element && record.target.closest(INPUT_SELECTOR$1) !== null) return false;
				const changed = [...record.addedNodes, ...record.removedNodes];
				if (changed.length === 0) return record.target instanceof Element && record.target.closest(SEAT_SELECTOR$2) !== null;
				if (changed.every(belongsToHighChurnSubtree)) return false;
				const targetElement = record.target instanceof Element ? record.target : void 0;
				if ((targetElement?.closest(CHAT_FLOW_SELECTOR$1) ?? null) !== null) return false;
				return (targetElement?.closest(SEAT_SELECTOR$2) ?? null) !== null || (targetElement?.closest(SCROLLPORT_SELECTOR$1) ?? null) !== null || changed.some((node) => node instanceof Element && (node.matches([
					SEAT_SELECTOR$2,
					CARD_SELECTOR,
					INPUT_SELECTOR$1
				].join(", ")) || node.querySelector([
					SEAT_SELECTOR$2,
					CARD_SELECTOR,
					INPUT_SELECTOR$1
				].join(", ")) !== null));
			};
			const observer = new MutationObserver((records) => {
				if (!records.some(touchComposerMutation)) return;
				synchronize();
			});
			observer.observe(doc.body, {
				childList: true,
				subtree: true,
				attributes: true,
				attributeFilter: [
					"aria-expanded",
					"data-phase",
					"data-content-phase"
				]
			});
			const modeObserver = new MutationObserver(() => {
				synchronize();
			});
			modeObserver.observe(doc.documentElement, {
				attributes: true,
				attributeFilter: [MODE_ATTRIBUTE$1, EMBEDDED_ATTRIBUTE]
			});
			doc.addEventListener("pointerdown", onPointerDown, true);
			doc.addEventListener("focusin", onFocusIn, true);
			doc.addEventListener("focusout", onFocusOut, true);
			doc.addEventListener("input", onInput, true);
			doc.addEventListener("click", onClick);
			synchronize();
			return () => {
				observer.disconnect();
				modeObserver.disconnect();
				doc.removeEventListener("pointerdown", onPointerDown, true);
				doc.removeEventListener("focusin", onFocusIn, true);
				doc.removeEventListener("focusout", onFocusOut, true);
				doc.removeEventListener("input", onInput, true);
				doc.removeEventListener("click", onClick);
				timers.forEach((timer) => {
					clearTimeout(timer);
				});
				timers.clear();
				if (current()) {
					ownership.originals.forEach((snapshot, seat) => {
						restoreSeat(seat, snapshot);
					});
					ownership.originals.clear();
					ownershipByDocument$1.delete(doc);
				}
			};
		}
		//#endregion
		//#region src/client/composer-dismiss.ts
		const SEAT_SELECTOR$1 = "[data-composer-seat]";
		const OPEN_PILL_SELECTOR = "[data-composer-card] + div[class*='dock'] button[aria-expanded='true'][aria-haspopup='dialog']";
		const HIDING_ATTRIBUTES = ["data-maid-composer-hidden", "data-maid-composer-capsule"];
		const installations$2 = /* @__PURE__ */ new WeakMap();
		/**
		* @param body - skin owning element (document.body) used to reach the
		* document; the hide states live on the composer seats.
		*/
		function installMaidComposerDismiss(body) {
			const doc = body.ownerDocument;
			let installation = installations$2.get(doc);
			if (installation === void 0) {
				installation = {
					users: 0,
					dispose: observeComposer(body)
				};
				installations$2.set(doc, installation);
			}
			const current = installation;
			current.users += 1;
			let active = true;
			return () => {
				if (!active) return;
				active = false;
				if (--current.users > 0) return;
				current.dispose();
				installations$2.delete(doc);
			};
		}
		function observeComposer(body) {
			const hidden = /* @__PURE__ */ new WeakMap();
			const synchronize = (seat) => {
				const hiding = HIDING_ATTRIBUTES.some((attribute) => seat.hasAttribute(attribute));
				if (hidden.get(seat) === hiding) return;
				hidden.set(seat, hiding);
				if (!hiding) return;
				seat.querySelectorAll(OPEN_PILL_SELECTOR).forEach((pill) => {
					pill.click();
				});
			};
			const observer = new MutationObserver((records) => {
				const seats = /* @__PURE__ */ new Set();
				for (const record of records) if (record.target instanceof HTMLElement && record.target.matches(SEAT_SELECTOR$1) && body.contains(record.target)) seats.add(record.target);
				seats.forEach(synchronize);
			});
			const dispose = () => {
				observer.disconnect();
			};
			try {
				observer.observe(body, {
					attributes: true,
					attributeFilter: [...HIDING_ATTRIBUTES],
					subtree: true
				});
				body.querySelectorAll(SEAT_SELECTOR$1).forEach(synchronize);
			} catch (error) {
				dispose();
				throw error;
			}
			return dispose;
		}
		//#endregion
		//#region ../shared/composer-editing.ts
		const INPUT_SELECTOR = "[data-composer-input]";
		const SEAT_SELECTOR = "[data-composer-seat]";
		const QUOTE_SELECTOR = "[data-composer-quote]";
		/** Track deliberate editing independently of the host's automatic focus. */
		function installComposerEditing(doc, activate) {
			let editing = /* @__PURE__ */ new WeakSet();
			let disposed = false;
			const begin = (input) => {
				const seat = input.closest(SEAT_SELECTOR);
				if (seat === null || editing.has(seat)) return;
				if (activate(seat)) editing.add(seat);
			};
			const onEdit = (event) => {
				const input = event.target instanceof Element ? event.target.closest(INPUT_SELECTOR) : null;
				if (input !== null) begin(input);
			};
			const onPointerDown = (event) => {
				if (event.button !== 0) return;
				const target = event.target;
				if (!(target instanceof Element)) return;
				if (target.closest(SEAT_SELECTOR) === null) editing = /* @__PURE__ */ new WeakSet();
				else onEdit(event);
			};
			const onFocusOut = (event) => {
				const seat = event.target instanceof Element ? event.target.closest(SEAT_SELECTOR) : null;
				if (seat === null) return;
				queueMicrotask(() => {
					if (!disposed && !seat.contains(doc.activeElement)) editing.delete(seat);
				});
			};
			const handleMutations = (records) => {
				if (disposed) return;
				for (const record of records) {
					if (record.type !== "childList" || !(record.target instanceof Element)) continue;
					const input = record.target.closest(INPUT_SELECTOR);
					if (input === null || !input.contains(doc.activeElement)) continue;
					const seat = input.closest(SEAT_SELECTOR);
					if (seat === null || editing.has(seat)) continue;
					if ([...record.addedNodes].some((node) => node instanceof Element && (node.matches(QUOTE_SELECTOR) || node.querySelector(QUOTE_SELECTOR) !== null))) begin(input);
				}
			};
			const editEvents = [
				"beforeinput",
				"input",
				"compositionstart"
			];
			const dispose = () => {
				disposed = true;
				editing = /* @__PURE__ */ new WeakSet();
				doc.removeEventListener("pointerdown", onPointerDown, true);
				doc.removeEventListener("focusout", onFocusOut, true);
				editEvents.forEach((type) => {
					doc.removeEventListener(type, onEdit, true);
				});
			};
			try {
				doc.addEventListener("pointerdown", onPointerDown, true);
				doc.addEventListener("focusout", onFocusOut, true);
				editEvents.forEach((type) => {
					doc.addEventListener(type, onEdit, true);
				});
			} catch (error) {
				dispose();
				throw error;
			}
			return {
				isEditing: (seat) => !disposed && editing.has(seat),
				handleMutations,
				dispose
			};
		}
		//#endregion
		//#region src/client/composer-scroll.ts
		/**
		* Composer visibility presentation, driven by the `composerVisibility` setting
		* (an attribute on <html>, owned by installMaidCustomization):
		*
		* - 'scroll': scrolling up through the transcript fades the
		*   docked composer out, scrolling back down (or reaching the bottom) fades
		*   it in. Ported from the ORCA LINK approach (see
		*   orca-link/src/client/composer-motion.ts).
		* - 'bottom': position instead of direction — the composer is
		*   shown only while the reader sits at the newest message and disappears
		*   while reading back.
		*
		* The module only presents a reversible visibility state on the host's
		* stable data hooks; it never submits prompts or creates sessions. When
		* neither mode is selected (or the manager has not applied a state yet), every
		* listener stays inert and no seat state is touched.
		*/
		const SCROLLPORT_SELECTOR = "[data-conversation-scroll]";
		const COMPOSER_SEAT_SELECTOR = "[data-composer-seat]";
		const CHAT_FLOW_SELECTOR = "[data-chat-flow]";
		const MODE_ATTRIBUTE = "data-maid-composer-mode";
		const HIDDEN_ATTRIBUTE = "data-maid-composer-hidden";
		const INTERACTIVE_ATTRIBUTE = "data-maid-composer-interactive";
		const NESTED_SCROLL_SURFACE_SELECTOR = [
			"[role=\"menu\"]",
			"[role=\"listbox\"]",
			"[role=\"dialog\"]",
			"[aria-modal=\"true\"]",
			"[data-radix-popper-content-wrapper]",
			"[data-floating-ui-portal]"
		].join(",");
		const TAIL_HIDE_THRESHOLD = 24;
		const SEAT_GESTURE_WINDOW_MS = 200;
		const KEYBOARD_SETTLE_MS = 800;
		const GEOMETRY_SETTLE_MS = 120;
		const GEOMETRY_MAX_WAIT_MS = 500;
		const NON_SCROLLABLE_TAGS = /* @__PURE__ */ new Set([
			"svg",
			"path",
			"circle",
			"rect",
			"line",
			"polygon",
			"polyline",
			"g",
			"defs",
			"use",
			"img",
			"br",
			"hr",
			"span",
			"strong",
			"em",
			"b",
			"i",
			"code",
			"a",
			"label",
			"button"
		]);
		const ownershipByDocument = /* @__PURE__ */ new WeakMap();
		function scrollEnabled(doc) {
			return doc.documentElement.getAttribute(MODE_ATTRIBUTE) === "scroll";
		}
		/** 「输入框置底」只跟随「是否停在最新消息处」，不再跟随滚动方向。 */
		function bottomOnlyEnabled(doc) {
			return doc.documentElement.getAttribute(MODE_ATTRIBUTE) === "bottom";
		}
		/** 当前生效的显隐模式；两者皆无时模块保持惰性。 */
		function activeMode(doc) {
			if (bottomOnlyEnabled(doc)) return "bottom";
			return scrollEnabled(doc) ? "scroll" : null;
		}
		/** The sticky seat is outside the transcript; a tall ask must not count as unread history. */
		function tailDistance(scrollport) {
			const flow = scrollport.querySelector(CHAT_FLOW_SELECTOR);
			if (flow === null || scrollport.clientHeight <= 0) return null;
			const viewportBottom = scrollport.getBoundingClientRect().top + scrollport.clientTop + scrollport.clientHeight;
			return flow.getBoundingClientRect().bottom - viewportBottom;
		}
		function activeSeatOf(scrollport) {
			if (conversationPhaseOf(scrollport) !== "active") return null;
			if (scrollport.querySelector(CHAT_FLOW_SELECTOR) === null) return null;
			return scrollport.querySelector(COMPOSER_SEAT_SELECTOR);
		}
		/**
		* Wheeling inside an open popover (model picker, mode list, attachments)
		* must not drive the composer state. Any scrollable element on the event
		* path before the transcript scrollport owns the gesture.
		*/
		function wheelBelongsToNestedSurface(event, scrollport, scrollableCache) {
			for (const candidate of event.composedPath()) {
				if (candidate === scrollport) break;
				if (!(candidate instanceof HTMLElement)) continue;
				if (candidate.matches(NESTED_SCROLL_SURFACE_SELECTOR)) return true;
				if (NON_SCROLLABLE_TAGS.has(candidate.tagName.toLowerCase())) continue;
				if (event.deltaY < 0 && candidate.scrollTop <= 0) continue;
				if (candidate.scrollHeight <= candidate.clientHeight) continue;
				let isScrollable = scrollableCache.get(candidate);
				if (isScrollable === void 0) {
					const style = getComputedStyle(candidate);
					isScrollable = /(auto|scroll)/.test(style.overflowY);
					scrollableCache.set(candidate, isScrollable);
				}
				if (!isScrollable) continue;
				if (event.deltaY < 0 && candidate.scrollTop > 0) return true;
				if (event.deltaY > 0 && candidate.scrollTop + candidate.clientHeight < candidate.scrollHeight) return true;
			}
			return false;
		}
		/**
		* The host composer renders the draft in a capped scroll box
		* (`overflow-y: auto` with `max-height`) inside the seat. A wheel gesture on
		* that box belongs to the draft outright — including once it reaches its edge,
		* where the host forwards the delta to the transcript. Driving the hide state
		* from that forwarded scroll would hide (and blur) the composer whose long
		* draft the user is reading, so such gestures never steer the seat.
		*/
		function wheelTargetsSeatDraft(event, scrollableCache) {
			const target = event.target;
			if (!(target instanceof Element)) return false;
			const seat = target.closest(COMPOSER_SEAT_SELECTOR);
			if (seat === null) return false;
			for (const candidate of event.composedPath()) {
				if (candidate === seat) break;
				if (!(candidate instanceof HTMLElement)) continue;
				if (candidate.scrollHeight <= candidate.clientHeight + 1) continue;
				let isScrollable = scrollableCache.get(candidate);
				if (isScrollable === void 0) {
					const style = getComputedStyle(candidate);
					isScrollable = /(auto|scroll)/.test(style.overflowY);
					scrollableCache.set(candidate, isScrollable);
				}
				if (isScrollable) return true;
			}
			return false;
		}
		/**
		* @param body - skin owning element (document.body) used to reach the
		* document; the switch attribute lives on documentElement.
		*/
		function installMaidComposerScroll(body) {
			const doc = body.ownerDocument;
			let editing;
			const token = Symbol("maid-composer-scroll");
			const ownership = ownershipByDocument.get(doc) ?? {
				token,
				originals: /* @__PURE__ */ new Map()
			};
			ownership.token = token;
			ownershipByDocument.set(doc, ownership);
			const current = () => ownership.token === token;
			const remember = (seat) => {
				if (ownership.originals.has(seat)) return;
				ownership.originals.forEach((_, remembered) => {
					if (!remembered.isConnected) ownership.originals.delete(remembered);
				});
				ownership.originals.set(seat, {
					hidden: seat.getAttribute(HIDDEN_ATTRIBUTE),
					interactive: seat.getAttribute(INTERACTIVE_ATTRIBUTE)
				});
			};
			const write = (seat, attribute, value) => {
				if (!current()) return;
				remember(seat);
				if (value === null) seat.removeAttribute(attribute);
				else seat.setAttribute(attribute, value);
			};
			const restoreSeat = (seat, snapshot) => {
				if (snapshot.hidden === null) seat.removeAttribute(HIDDEN_ATTRIBUTE);
				else seat.setAttribute(HIDDEN_ATTRIBUTE, snapshot.hidden);
				if (snapshot.interactive === null) seat.removeAttribute(INTERACTIVE_ATTRIBUTE);
				else seat.setAttribute(INTERACTIVE_ATTRIBUTE, snapshot.interactive);
			};
			const clearSeatStates = () => {
				if (!current()) return;
				ownership.originals.forEach((snapshot, seat) => {
					restoreSeat(seat, snapshot);
				});
			};
			const lastTops = /* @__PURE__ */ new WeakMap();
			const tailOffsetCache = /* @__PURE__ */ new WeakMap();
			const scrollableCache = /* @__PURE__ */ new WeakMap();
			const pendingScrollports = /* @__PURE__ */ new Set();
			let scrollFrame;
			let syncFrame;
			const readTailDistance = (scrollport, scrollTop, useCache) => {
				if (useCache) {
					const cachedOffset = tailOffsetCache.get(scrollport);
					if (cachedOffset !== void 0) return cachedOffset - scrollTop;
				}
				const distance = tailDistance(scrollport);
				if (distance !== null) tailOffsetCache.set(scrollport, scrollTop + distance);
				else tailOffsetCache.delete(scrollport);
				return distance;
			};
			const blurSeat = (seat) => {
				const active = doc.activeElement;
				if (active instanceof HTMLElement && seat.contains(active)) active.blur();
			};
			const hideSeat = (seat) => {
				if (!current() || activeMode(doc) === null) return;
				if (editing?.isEditing(seat)) return;
				if (seat.hasAttribute(HIDDEN_ATTRIBUTE)) return;
				write(seat, INTERACTIVE_ATTRIBUTE, null);
				blurSeat(seat);
				write(seat, HIDDEN_ATTRIBUTE, "");
			};
			const showSeat = (seat) => {
				if (!seat.hasAttribute(HIDDEN_ATTRIBUTE)) return;
				write(seat, HIDDEN_ATTRIBUTE, null);
			};
			const activateSeat = (seat) => {
				showSeat(seat);
				write(seat, INTERACTIVE_ATTRIBUTE, "");
				if (activeMode(doc) === null) write(seat, INTERACTIVE_ATTRIBUTE, null);
			};
			const geometryBindings = /* @__PURE__ */ new Map();
			const pendingGeometry = /* @__PURE__ */ new Map();
			let geometryTask;
			let geometryDeadline = 0;
			const cancelGeometry = () => {
				if (geometryTask !== void 0) clearTimeout(geometryTask);
				geometryTask = void 0;
				pendingGeometry.clear();
			};
			const releaseGeometryObservers = () => {
				geometryBindings.forEach((binding) => {
					binding.observer.disconnect();
				});
				geometryBindings.clear();
				cancelGeometry();
			};
			const readGeometryDecision = (scrollport, seat, mode, useCache) => {
				if (!current() || activeSeatOf(scrollport) !== seat) return null;
				if (mode === "bottom") {
					const distance = readTailDistance(scrollport, scrollport.scrollTop, useCache);
					if (distance === null || distance <= 0) return {
						scrollport,
						seat,
						action: "show"
					};
					if (distance > TAIL_HIDE_THRESHOLD) return {
						scrollport,
						seat,
						action: "hide"
					};
					return {
						scrollport,
						seat,
						action: "none"
					};
				}
				if (mode === "scroll") {
					const distance = readTailDistance(scrollport, scrollport.scrollTop, useCache);
					if (distance === null || distance <= 0) return {
						scrollport,
						seat,
						action: "show"
					};
				}
				return {
					scrollport,
					seat,
					action: "none"
				};
			};
			const applyGeometryDecisions = (decisions) => {
				for (const decision of decisions) if (decision.action === "show") showSeat(decision.seat);
				else if (decision.action === "hide") hideSeat(decision.seat);
			};
			const flushGeometry = () => {
				geometryTask = void 0;
				const queued = [...pendingGeometry];
				pendingGeometry.clear();
				if (queued.length === 0) return;
				const mode = activeMode(doc);
				const decisions = [];
				for (const [scrollport, seat] of queued) {
					const decision = readGeometryDecision(scrollport, seat, mode, false);
					if (decision !== null) decisions.push(decision);
				}
				applyGeometryDecisions(decisions);
			};
			const scheduleGeometry = (scrollport, seat) => {
				tailOffsetCache.delete(scrollport);
				pendingGeometry.set(scrollport, seat);
				const now = Date.now();
				if (geometryTask === void 0) geometryDeadline = now + GEOMETRY_MAX_WAIT_MS;
				else clearTimeout(geometryTask);
				const delay = Math.max(0, Math.min(GEOMETRY_SETTLE_MS, geometryDeadline - now));
				geometryTask = setTimeout(flushGeometry, delay);
			};
			const observeGeometry = (scrollport, seat) => {
				const flow = scrollport.querySelector(CHAT_FLOW_SELECTOR);
				const previous = geometryBindings.get(scrollport);
				if (previous?.seat === seat && previous.flow === flow) return;
				geometryBindings.forEach((binding, bound) => {
					if (bound.isConnected) return;
					binding.observer.disconnect();
					geometryBindings.delete(bound);
					tailOffsetCache.delete(bound);
				});
				previous?.observer.disconnect();
				geometryBindings.delete(scrollport);
				if (flow === null || typeof ResizeObserver === "undefined") return;
				const observer = new ResizeObserver(() => {
					scheduleGeometry(scrollport, seat);
				});
				geometryBindings.set(scrollport, {
					seat,
					flow,
					observer
				});
				observer.observe(scrollport);
				observer.observe(flow);
				observer.observe(seat);
			};
			/** Observe only the three layout owners, including ask takeover and viewport resizing. */
			const synchronizeGeometry = () => {
				if (!current()) return;
				geometryBindings.forEach((binding, scrollport) => {
					if (scrollport.isConnected && activeSeatOf(scrollport) === binding.seat) return;
					binding.observer.disconnect();
					geometryBindings.delete(scrollport);
					tailOffsetCache.delete(scrollport);
				});
				const mode = activeMode(doc);
				if (mode === null) {
					releaseGeometryObservers();
					return;
				}
				const pairs = [];
				doc.querySelectorAll(SCROLLPORT_SELECTOR).forEach((scrollport) => {
					const seat = activeSeatOf(scrollport);
					if (seat === null) return;
					tailOffsetCache.delete(scrollport);
					observeGeometry(scrollport, seat);
					pairs.push([scrollport, seat]);
				});
				const decisions = [];
				for (const [scrollport, seat] of pairs) {
					const decision = readGeometryDecision(scrollport, seat, mode, false);
					if (decision !== null) decisions.push(decision);
				}
				applyGeometryDecisions(decisions);
			};
			const scheduleSynchronize = () => {
				if (syncFrame !== void 0 || !current()) return;
				if (typeof requestAnimationFrame === "function") syncFrame = requestAnimationFrame(() => {
					syncFrame = void 0;
					synchronizeGeometry();
				});
				else synchronizeGeometry();
			};
			let seatGestureUntil = 0;
			const flushScrollFrame = () => {
				scrollFrame = void 0;
				if (!current()) {
					pendingScrollports.clear();
					return;
				}
				const scrollports = [...pendingScrollports];
				pendingScrollports.clear();
				if (scrollports.length === 0) return;
				const mode = activeMode(doc);
				if (mode === null) {
					for (const scrollport of scrollports) lastTops.delete(scrollport);
					return;
				}
				const now = Date.now();
				const decisions = [];
				const toObserve = [];
				for (const scrollport of scrollports) {
					if (!scrollport.isConnected) continue;
					const seat = activeSeatOf(scrollport);
					if (seat === null) continue;
					const top = scrollport.scrollTop;
					const previousTop = lastTops.get(scrollport);
					lastTops.set(scrollport, top);
					toObserve.push([scrollport, seat]);
					if (mode === "bottom") {
						const distance = readTailDistance(scrollport, top, true);
						if (distance === null || distance <= 0) decisions.push({
							scrollport,
							seat,
							action: "show"
						});
						else if (distance > TAIL_HIDE_THRESHOLD) decisions.push({
							scrollport,
							seat,
							action: "hide"
						});
						continue;
					}
					if (now < seatGestureUntil) continue;
					const distance = readTailDistance(scrollport, top, true);
					if (distance === null || distance <= 0) {
						decisions.push({
							scrollport,
							seat,
							action: "show"
						});
						continue;
					}
					if (previousTop !== void 0 && top > previousTop) decisions.push({
						scrollport,
						seat,
						action: "show"
					});
					else if (previousTop !== void 0 && top < previousTop && distance > TAIL_HIDE_THRESHOLD) decisions.push({
						scrollport,
						seat,
						action: "hide"
					});
				}
				for (const [scrollport, seat] of toObserve) observeGeometry(scrollport, seat);
				applyGeometryDecisions(decisions);
			};
			const onScroll = (event) => {
				if (!current()) return;
				const scrollport = event.target;
				if (!(scrollport instanceof HTMLElement) || !scrollport.matches(SCROLLPORT_SELECTOR)) return;
				if (activeMode(doc) === null) {
					lastTops.delete(scrollport);
					return;
				}
				pendingScrollports.add(scrollport);
				if (scrollFrame !== void 0) return;
				if (typeof requestAnimationFrame === "function") scrollFrame = requestAnimationFrame(flushScrollFrame);
				else flushScrollFrame();
			};
			const onWheel = (event) => {
				if (!current()) return;
				if (activeMode(doc) !== "scroll") return;
				if (wheelTargetsSeatDraft(event, scrollableCache)) {
					seatGestureUntil = Math.max(seatGestureUntil, Date.now() + SEAT_GESTURE_WINDOW_MS);
					return;
				}
				for (const candidate of event.composedPath()) {
					if (!(candidate instanceof HTMLElement) || !candidate.matches(SCROLLPORT_SELECTOR)) continue;
					const scrollport = candidate;
					if (wheelBelongsToNestedSurface(event, scrollport, scrollableCache)) return;
					if (activeSeatOf(scrollport) === null) return;
					if (!lastTops.has(scrollport)) lastTops.set(scrollport, scrollport.scrollTop);
					return;
				}
			};
			const settleKeyboard = () => {
				seatGestureUntil = Math.max(seatGestureUntil, Date.now() + KEYBOARD_SETTLE_MS);
			};
			const onFocusIn = (event) => {
				if (!current()) return;
				const target = event.target;
				if (!(target instanceof Element)) return;
				const seat = target.closest(COMPOSER_SEAT_SELECTOR);
				if (seat === null || conversationPhaseOf(seat) !== "active") return;
				activateSeat(seat);
				settleKeyboard();
			};
			const onViewportResize = () => {
				if (!current() || activeMode(doc) === null) return;
				if ((doc.activeElement?.closest(COMPOSER_SEAT_SELECTOR) ?? null) !== null) settleKeyboard();
			};
			const onFocusOut = (event) => {
				const target = event.target;
				if (!(target instanceof Element)) return;
				const seat = target.closest(COMPOSER_SEAT_SELECTOR);
				if (seat === null) return;
				queueMicrotask(() => {
					if (current() && !seat.contains(doc.activeElement)) write(seat, INTERACTIVE_ATTRIBUTE, null);
				});
			};
			const stateObserver = new MutationObserver((records) => {
				if (!current()) return;
				if (!records.some((record) => record.type === "attributes" && (record.attributeName === MODE_ATTRIBUTE || record.attributeName === "data-maid-composer-embedded"))) return;
				if (activeMode(doc) === null || records.some((record) => record.attributeName === "data-maid-composer-embedded")) clearSeatStates();
				syncStructureObserver();
				synchronizeGeometry();
			});
			stateObserver.observe(doc.documentElement, {
				attributes: true,
				attributeFilter: [MODE_ATTRIBUTE, EMBEDDED_ATTRIBUTE]
			});
			const structureObserver = new MutationObserver((records) => {
				if (!current()) return;
				editing?.handleMutations(records);
				const hooks = `${SCROLLPORT_SELECTOR}, ${COMPOSER_SEAT_SELECTOR}, ${CHAT_FLOW_SELECTOR}`;
				if (!records.some((record) => {
					if ((record.target instanceof Element ? record.target : record.target.parentElement)?.closest(`${CHAT_FLOW_SELECTOR}, ${COMPOSER_SEAT_SELECTOR}`)) return false;
					if (record.type === "attributes") return true;
					return [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof Element && (node.matches(hooks) || node.querySelector(hooks) !== null));
				})) return;
				scheduleSynchronize();
			});
			let observingStructure = false;
			const syncStructureObserver = () => {
				const on = activeMode(doc) !== null;
				if (on === observingStructure) return;
				observingStructure = on;
				if (on) structureObserver.observe(body, {
					childList: true,
					subtree: true,
					attributes: true,
					attributeFilter: ["data-phase", "data-content-phase"]
				});
				else structureObserver.disconnect();
			};
			doc.addEventListener("scroll", onScroll, true);
			doc.addEventListener("wheel", onWheel, true);
			doc.addEventListener("focusin", onFocusIn, true);
			doc.addEventListener("focusout", onFocusOut, true);
			const view = doc.defaultView;
			view?.addEventListener("resize", onViewportResize);
			view?.visualViewport?.addEventListener("resize", onViewportResize);
			syncStructureObserver();
			synchronizeGeometry();
			editing = installComposerEditing(doc, (seat) => {
				if (!current() || activeMode(doc) === null || conversationPhaseOf(seat) !== "active") return false;
				activateSeat(seat);
				return true;
			});
			return () => {
				editing?.dispose();
				stateObserver.disconnect();
				structureObserver.disconnect();
				if (scrollFrame !== void 0 && typeof cancelAnimationFrame === "function") cancelAnimationFrame(scrollFrame);
				scrollFrame = void 0;
				pendingScrollports.clear();
				if (syncFrame !== void 0 && typeof cancelAnimationFrame === "function") cancelAnimationFrame(syncFrame);
				syncFrame = void 0;
				releaseGeometryObservers();
				doc.removeEventListener("scroll", onScroll, true);
				doc.removeEventListener("wheel", onWheel, true);
				doc.removeEventListener("focusin", onFocusIn, true);
				doc.removeEventListener("focusout", onFocusOut, true);
				view?.removeEventListener("resize", onViewportResize);
				view?.visualViewport?.removeEventListener("resize", onViewportResize);
				if (current()) {
					clearSeatStates();
					ownership.originals.clear();
					ownershipByDocument.delete(doc);
				}
			};
		}
		//#endregion
		//#region src/client/mobile-drawer.ts
		/**
		* A session activation may leave the drawer open. Recheck on the next frame
		* before touching its toggle, since selectPanel can already have closed it.
		* The host owns the drawer mask and any nested dialog.
		*
		* The overlay is the host's own mode, not a width this module guesses. The
		* layout marks the frame with `data-sidebar-drawer` exactly while it runs the
		* column as an overlay; between `SIDEBAR_DRAWER_BREAKPOINT` and
		* `SIDEBAR_AUTO_COLLAPSE` the expanded column is docked inline with no scrim,
		* and dismissing it there would swallow the tap that was meant for the
		* conversation.
		*/
		const DRAWER_FRAME_SELECTOR = "[data-sidebar-drawer]:not([data-sidebar-collapsed])";
		const SIDEBAR_COLUMN_SELECTOR$1 = "[class*='sidebarCol']";
		const SESSION_ROW_SELECTOR = "[data-maid-session-row], [role=\"treeitem\"][class*=\"sessionRow\"]";
		const ROW_AFFORDANCE_SELECTOR = "[role=\"menu\"], [role=\"dialog\"]:not([data-shortcut-modal=\"sidebar\"]), input, textarea, [aria-haspopup]";
		/** Popups own the tap that dismisses them, so the drawer waits its turn. */
		const OPEN_POPUP_SELECTOR = [
			"[role=\"menu\"]",
			"[role=\"listbox\"]",
			"[role=\"dialog\"]",
			"[aria-modal=\"true\"]",
			"[data-radix-popper-content-wrapper]",
			"[data-floating-ui-portal]"
		].join(",");
		/** The host's resize handle is a drag, not a dismissal. */
		const DRAG_HANDLE_SELECTOR = "[class*='handle']";
		/** How long a dismissing pointer keeps swallowing the click it produced. */
		const SWALLOW_WINDOW_MS = 400;
		/**
		* Close the narrow sidebar when a session row (or the sidebar's New Session
		* button) is activated, and when a tap lands outside the open drawer.
		* @param body - skin owning element (document.body); supplies the document and view.
		* @returns disposer removing the listeners installed here.
		*/
		function installMaidMobileDrawerAutoClose(body) {
			const doc = body.ownerDocument;
			const view = doc.defaultView;
			if (view === null) return () => {};
			let pendingFrame = null;
			let swallowTimer = null;
			const drawerOpen = () => doc.querySelector(DRAWER_FRAME_SELECTOR) !== null && (doc.querySelector(SIDEBAR_COLUMN_SELECTOR$1)?.getBoundingClientRect().width ?? 0) > 0;
			const closeDrawer = () => {
				if (!drawerOpen()) return;
				doc.querySelector(SIDEBAR_COLUMN_SELECTOR$1)?.querySelector("button[data-sidebar-toggle]")?.click();
			};
			/** Gestures that keep the drawer open: its own chrome, a popup, a drag handle. */
			const ownsGesture = (target) => target.closest(SIDEBAR_COLUMN_SELECTOR$1) !== null || target.closest(ROW_AFFORDANCE_SELECTOR) !== null || target.closest(DRAG_HANDLE_SELECTOR) !== null || doc.querySelector(OPEN_POPUP_SELECTOR) !== null;
			/** Dismiss the drawer for a gesture outside it; true when it was open to close. */
			const dismissOutside = (target) => {
				if (!drawerOpen() || ownsGesture(target)) return false;
				closeDrawer();
				return true;
			};
			const armSwallow = () => {
				if (swallowTimer !== null) clearTimeout(swallowTimer);
				swallowTimer = setTimeout(() => {
					swallowTimer = null;
				}, SWALLOW_WINDOW_MS);
			};
			const releaseSwallow = () => {
				if (swallowTimer === null) return false;
				clearTimeout(swallowTimer);
				swallowTimer = null;
				return true;
			};
			const onPointerDown = (event) => {
				if (event.isPrimary === false || event.button > 0) return;
				releaseSwallow();
				const target = event.target;
				if (!(target instanceof Element) || !dismissOutside(target)) return;
				armSwallow();
			};
			const onPointerCancel = (event) => {
				if (event.isPrimary !== false) releaseSwallow();
			};
			const onMouseDown = (event) => {
				if (swallowTimer !== null) event.preventDefault();
			};
			const onClick = (event) => {
				const target = event.target;
				if (!(target instanceof Element)) return;
				if (releaseSwallow()) {
					event.preventDefault();
					event.stopPropagation();
					return;
				}
				if (drawerOpen() && dismissOutside(target)) return;
				if (target.closest(ROW_AFFORDANCE_SELECTOR) !== null) return;
				const row = target.closest(SESSION_ROW_SELECTOR);
				const newSession = target.closest("button[class*='newSession']");
				if (row === null && newSession === null) return;
				if (target.closest(SIDEBAR_COLUMN_SELECTOR$1) === null) return;
				const control = target.closest("button, [role=\"button\"], a");
				if (control !== null && row !== null && control !== row && row.contains(control)) return;
				if (!drawerOpen() || pendingFrame !== null) return;
				pendingFrame = view.requestAnimationFrame(() => {
					pendingFrame = null;
					closeDrawer();
				});
			};
			doc.addEventListener("pointerdown", onPointerDown, true);
			doc.addEventListener("pointercancel", onPointerCancel, true);
			doc.addEventListener("mousedown", onMouseDown, true);
			doc.addEventListener("click", onClick, true);
			return () => {
				doc.removeEventListener("pointerdown", onPointerDown, true);
				doc.removeEventListener("pointercancel", onPointerCancel, true);
				doc.removeEventListener("mousedown", onMouseDown, true);
				doc.removeEventListener("click", onClick, true);
				if (pendingFrame !== null) view.cancelAnimationFrame(pendingFrame);
				pendingFrame = null;
				releaseSwallow();
			};
		}
		//#endregion
		//#region src/client/mobile-viewport.ts
		/**
		* Phone viewport: keep the host shell and the composer inside the band the
		* software keyboard leaves visible.
		*
		* The landing-page shell needs to follow the visual viewport. Active
		* conversations instead keep the host's viewport behavior: the browser pans
		* to the caret, including when a landscape keyboard leaves less room than
		* the composer itself. Resizing that shell would put the editor above its
		* scrollport and behind the conversation header.
		*
		* This module publishes `--maid-vv-height` and `--maid-vv-top` and marks the
		* root so the stylesheet can pin the landing page to the band `VisualViewport`
		* reports. It also brings the landing-page composer
		* back into the band once per keyboard opening, which is what a landscape phone
		* needs: the hero stack is centred and taller than the band, so the composer
		* would otherwise sit below the fold.
		*
		* Every write is idempotent and remembered, so a viewport that stops changing
		* stops writing; the disposer removes the listeners and published state.
		*/
		/** Root attribute that tells the stylesheet the shell is pinned to the keyboard. */
		const KEYBOARD_ATTRIBUTE = "data-maid-keyboard";
		/** The visual viewport's height, published for the shell and the takeover cards. */
		const HEIGHT_PROPERTY = "--maid-vv-height";
		/** The visual viewport's offset from the layout viewport's top edge. */
		const TOP_PROPERTY = "--maid-vv-top";
		/** The seat's card: the composer while a prompt is being drafted. */
		const COMPOSER_CARD_SELECTOR = "[data-composer-card]";
		/** The takeover card that replaces the composer while a question or plan pends. */
		const TAKEOVER_CARD_SELECTOR = ":is([data-question-key], [data-plan-review-key]) > section";
		/** Phone widths own the keyboard shell even with a mouse, as narrow desktop windows do. */
		const PHONE_MAX_WIDTH = 700;
		/** Narrow desktop windows share the phone layout; landscape phones use touch. */
		const MOBILE_QUERY = `(max-width: ${PHONE_MAX_WIDTH}px), (pointer: coarse)`;
		/** A visual viewport this much shorter than the layout viewport is a keyboard. */
		const KEYBOARD_MIN_GAP = 120;
		/** The composer mounts with the shell; a few settle passes cover the rest. */
		const SETTLE_DELAYS = [
			250,
			1e3,
			3e3
		];
		const viewports = /* @__PURE__ */ new WeakMap();
		/**
		* Whether the skin's phone layout owns this viewport: a narrow window, or a
		* touch pointer even in landscape. Shares the keyboard shell's query below, so
		* the phone-only customization values follow the same devices as that shell.
		* @param view - window whose media query is read.
		* @returns true when the phone layout applies.
		*/
		function matchesMobile(view) {
			const media = view.matchMedia?.(MOBILE_QUERY);
			return media === void 0 ? view.innerWidth <= PHONE_MAX_WIDTH : media.matches;
		}
		/**
		* Keep the phone shell inside the visual viewport while the software keyboard is
		* open.
		* @param body - skin owning element (document.body); supplies the document and view.
		* @returns disposer removing every owned listener, attribute and variable.
		*/
		function installMaidMobileViewport(body) {
			let state = viewports.get(body);
			if (state === void 0) {
				state = {
					owners: 0,
					dispose: installViewportController(body)
				};
				viewports.set(body, state);
			}
			const owned = state;
			owned.owners++;
			let released = false;
			return () => {
				if (released) return;
				released = true;
				if (--owned.owners > 0) return;
				viewports.delete(body);
				owned.dispose();
			};
		}
		/** Share one media listener and viewport activation across overlapping applies. */
		function installViewportController(body) {
			const media = body.ownerDocument.defaultView?.matchMedia?.(MOBILE_QUERY);
			if (media === void 0) return () => {};
			let disposeViewport;
			let disposed = false;
			const synchronize = () => {
				if (disposed) return;
				if (media.matches) disposeViewport ??= installMobileViewport(body, media);
				else {
					disposeViewport?.();
					disposeViewport = void 0;
				}
			};
			const dispose = () => {
				disposed = true;
				media.removeEventListener("change", synchronize);
				disposeViewport?.();
				disposeViewport = void 0;
			};
			try {
				media.addEventListener("change", synchronize);
				synchronize();
			} catch (error) {
				dispose();
				throw error;
			}
			return dispose;
		}
		/** Install viewport work only while its phone or touch consumers can use it. */
		function installMobileViewport(body, media) {
			const doc = body.ownerDocument;
			const defaultView = doc.defaultView;
			if (defaultView === null) return () => {};
			const view = defaultView;
			const root = doc.documentElement;
			const visual = view.visualViewport ?? null;
			const raf = view.requestAnimationFrame?.bind(view);
			const caf = view.cancelAnimationFrame?.bind(view);
			let frame = null;
			let nudgeFrame = null;
			let pending = false;
			let disposed = false;
			let heightWritten = null;
			let topWritten = null;
			let keyboardMarked = false;
			const settleTimers = [];
			const originalHeight = root.style.getPropertyValue(HEIGHT_PROPERTY);
			const originalHeightPriority = root.style.getPropertyPriority(HEIGHT_PROPERTY);
			const originalTop = root.style.getPropertyValue(TOP_PROPERTY);
			const originalTopPriority = root.style.getPropertyPriority(TOP_PROPERTY);
			const originalKeyboard = root.getAttribute(KEYBOARD_ATTRIBUTE);
			const restoreViewport = () => {
				if (heightWritten !== null && root.style.getPropertyValue(HEIGHT_PROPERTY) === heightWritten && root.style.getPropertyPriority(HEIGHT_PROPERTY) === "") {
					if (originalHeight === "") root.style.removeProperty(HEIGHT_PROPERTY);
					else root.style.setProperty(HEIGHT_PROPERTY, originalHeight, originalHeightPriority);
				}
				if (topWritten !== null && root.style.getPropertyValue(TOP_PROPERTY) === topWritten && root.style.getPropertyPriority(TOP_PROPERTY) === "") {
					if (originalTop === "") root.style.removeProperty(TOP_PROPERTY);
					else root.style.setProperty(TOP_PROPERTY, originalTop, originalTopPriority);
				}
				heightWritten = null;
				topWritten = null;
				if (keyboardMarked && root.getAttribute(KEYBOARD_ATTRIBUTE) === "open") {
					if (originalKeyboard === null) root.removeAttribute(KEYBOARD_ATTRIBUTE);
					else root.setAttribute(KEYBOARD_ATTRIBUTE, originalKeyboard);
				}
				keyboardMarked = false;
			};
			/** The card whose top the band must contain: the composer, or its takeover. */
			const resolveAnchor = () => doc.querySelector(COMPOSER_CARD_SELECTOR) ?? doc.querySelector(TAKEOVER_CARD_SELECTOR);
			const publish = (property, value, previous) => {
				if (value === previous) return previous;
				root.style.setProperty(property, value);
				return value;
			};
			function update() {
				if (disposed) return;
				const phone = view.innerWidth <= PHONE_MAX_WIDTH;
				const unscaled = visual === null || Math.abs(visual.scale - 1) <= .01;
				const height = visual !== null && unscaled ? visual.height : view.innerHeight;
				const offset = visual !== null && unscaled ? visual.offsetTop : 0;
				const keyboard = media.matches && visual !== null && unscaled && view.innerHeight - visual.height > KEYBOARD_MIN_GAP;
				const opened = keyboard && !keyboardMarked;
				if (!phone && !keyboard) {
					restoreViewport();
					return;
				}
				heightWritten = publish(HEIGHT_PROPERTY, `${Math.round(height)}px`, heightWritten);
				topWritten = publish(TOP_PROPERTY, `${Math.round(offset)}px`, topWritten);
				if (keyboard !== keyboardMarked) {
					keyboardMarked = keyboard;
					if (keyboard) root.setAttribute(KEYBOARD_ATTRIBUTE, "open");
					else if (originalKeyboard === null) root.removeAttribute(KEYBOARD_ATTRIBUTE);
					else root.setAttribute(KEYBOARD_ATTRIBUTE, originalKeyboard);
				}
				if (!opened) return;
				if (body.hasAttribute("data-maid-conversation-active")) return;
				const anchor = resolveAnchor();
				const box = anchor?.getBoundingClientRect();
				if (anchor === null || box === void 0 || box.bottom <= offset + height + 1) return;
				const nudge = () => {
					nudgeFrame = null;
					if (!disposed && keyboardMarked) anchor.scrollIntoView?.({
						block: "end",
						inline: "nearest"
					});
				};
				if (raf === void 0) nudge();
				else nudgeFrame = raf(nudge);
			}
			function schedule() {
				if (pending || disposed) return;
				pending = true;
				if (raf === void 0) {
					pending = false;
					update();
					return;
				}
				frame = raf(() => {
					frame = null;
					pending = false;
					update();
				});
			}
			const onViewportChange = () => {
				schedule();
			};
			const dispose = () => {
				disposed = true;
				if (frame !== null && caf !== void 0) caf(frame);
				if (nudgeFrame !== null && caf !== void 0) caf(nudgeFrame);
				frame = null;
				nudgeFrame = null;
				pending = false;
				for (const timer of settleTimers) clearTimeout(timer);
				settleTimers.length = 0;
				view.removeEventListener("resize", onViewportChange);
				doc.removeEventListener("focusin", onViewportChange, true);
				visual?.removeEventListener("resize", onViewportChange);
				visual?.removeEventListener("scroll", onViewportChange);
				restoreViewport();
			};
			try {
				view.addEventListener("resize", onViewportChange);
				doc.addEventListener("focusin", onViewportChange, true);
				visual?.addEventListener("resize", onViewportChange);
				visual?.addEventListener("scroll", onViewportChange);
				schedule();
				for (const delay of SETTLE_DELAYS) settleTimers.push(setTimeout(() => {
					schedule();
				}, delay));
			} catch (error) {
				dispose();
				throw error;
			}
			return dispose;
		}
		//#endregion
		//#region src/client/settings-navigation.ts
		const NAV_SELECTOR = "[data-slot='sidebar.settings'] > [role='presentation'] > [role='dialog'] > nav, body > [data-document-portal] > [role='presentation'] > [role='dialog'][data-shortcut-modal='settings'] > nav";
		const MORE_ATTRIBUTE = "data-maid-settings-more";
		const installations$1 = /* @__PURE__ */ new WeakMap();
		/** The existing settings observer calls synchronize when the host replaces its navigation. */
		function createMaidSettingsNavigation(body) {
			const doc = body.ownerDocument;
			let installation = installations$1.get(doc);
			if (installation === void 0) {
				installation = {
					users: 0,
					controller: createNavigation(body)
				};
				installations$1.set(doc, installation);
			}
			const current = installation;
			current.users += 1;
			let active = true;
			return {
				synchronize: () => {
					if (active) current.controller.synchronize();
				},
				dispose: () => {
					if (!active) return;
					active = false;
					if (--current.users > 0) return;
					current.controller.dispose();
					installations$1.delete(doc);
				}
			};
		}
		function createNavigation(body) {
			let active = true;
			let nav = null;
			let list = null;
			let originalMore = null;
			let writtenMore = null;
			let resizeObserver;
			const update = () => {
				if (!active || nav === null || list === null) return;
				writtenMore = list.scrollHeight - list.clientHeight - Math.max(0, list.scrollTop) > 1 ? "" : null;
				if (nav.getAttribute(MORE_ATTRIBUTE) === writtenMore) return;
				if (writtenMore === null) nav.removeAttribute(MORE_ATTRIBUTE);
				else nav.setAttribute(MORE_ATTRIBUTE, writtenMore);
			};
			const detach = () => {
				resizeObserver?.disconnect();
				resizeObserver = void 0;
				list?.removeEventListener("scroll", update);
				if (nav !== null && nav.getAttribute(MORE_ATTRIBUTE) === writtenMore) {
					if (originalMore === null) nav.removeAttribute(MORE_ATTRIBUTE);
					else nav.setAttribute(MORE_ATTRIBUTE, originalMore);
				}
				nav = null;
				list = null;
			};
			const synchronize = () => {
				if (!active) return;
				const nextNav = body.querySelector(NAV_SELECTOR);
				const nextList = nextNav?.querySelector(":scope > :last-child") ?? null;
				if (nav !== nextNav || list !== nextList) {
					detach();
					nav = nextNav;
					list = nextList;
					originalMore = nav?.getAttribute(MORE_ATTRIBUTE) ?? null;
					writtenMore = originalMore;
					if (list !== null) try {
						list.addEventListener("scroll", update, { passive: true });
						if (typeof ResizeObserver !== "undefined") {
							resizeObserver = new ResizeObserver(update);
							resizeObserver.observe(list);
						}
					} catch (error) {
						detach();
						throw error;
					}
				}
				update();
			};
			const dispose = () => {
				if (!active) return;
				active = false;
				detach();
			};
			return {
				synchronize,
				dispose
			};
		}
		const SKIN_CUSTOMIZATION_EVENTS = {
			[1]: {
				register: "dsh:skin-customization-register-v1",
				unregister: "dsh:skin-customization-unregister-v1",
				ready: "dsh:skin-customization-ready-v1"
			},
			[2]: {
				register: "dsh:skin-customization-register-v2",
				unregister: "dsh:skin-customization-unregister-v2",
				ready: "dsh:skin-customization-ready-v2"
			}
		};
		SKIN_CUSTOMIZATION_EVENTS[2].register;
		SKIN_CUSTOMIZATION_EVENTS[2].unregister;
		SKIN_CUSTOMIZATION_EVENTS[2].ready;
		/**
		* Expose one skin definition without a runtime dependency on the manager.
		* The ready handshake makes load order and manager hot reload irrelevant.
		*/
		function exposeSkinCustomization(definition, target = window) {
			const token = {};
			const events = SKIN_CUSTOMIZATION_EVENTS[definition.protocol];
			const register = () => {
				target.dispatchEvent(new CustomEvent(events.register, { detail: {
					token,
					definition
				} }));
			};
			target.addEventListener(events.ready, register);
			register();
			return () => {
				target.removeEventListener(events.ready, register);
				target.dispatchEvent(new CustomEvent(events.unregister, { detail: {
					token,
					definition
				} }));
				definition.apply(null);
			};
		}
		/** Attribute projection helper for skins; it restores only values it still owns. */
		var SkinAttributeProjector = class {
			root;
			originals = /* @__PURE__ */ new Map();
			owned = /* @__PURE__ */ new Map();
			constructor(root = document.documentElement) {
				this.root = root;
			}
			set(attribute, value) {
				if (!this.originals.has(attribute)) this.originals.set(attribute, this.root.getAttribute(attribute));
				this.root.setAttribute(attribute, value);
				this.owned.set(attribute, value);
			}
			unset(attribute) {
				if (!this.originals.has(attribute)) this.originals.set(attribute, this.root.getAttribute(attribute));
				this.root.removeAttribute(attribute);
				this.owned.set(attribute, null);
			}
			release(attribute) {
				const attributes = attribute === void 0 ? [...this.originals.keys()] : [attribute];
				for (const name of attributes) {
					if (!this.originals.has(name)) continue;
					const original = this.originals.get(name) ?? null;
					if (this.root.getAttribute(name) === this.owned.get(name)) {
						if (original === null) this.root.removeAttribute(name);
						else this.root.setAttribute(name, original);
					}
					this.originals.delete(name);
					this.owned.delete(name);
				}
			}
		};
		//#endregion
		//#region src/client/customization.ts
		const ATTR_ART = "data-dsh-whale-maid-art";
		const ATTR_FONT = "data-dsh-whale-maid-font";
		const ATTR_WORKSPACE_FONT = "data-dsh-whale-maid-workspace-font";
		const ATTR_MODEL_EXIT = "data-dsh-whale-maid-model-exit";
		const ATTR_MODEL = "data-dsh-whale-model";
		const ATTR_FLASH_GLASSES = "data-dsh-whale-maid-flash-glasses";
		const ATTR_COMPOSER_MODE = "data-maid-composer-mode";
		const ATTR_COMPOSER_EMBEDDED = "data-maid-composer-embedded";
		const ATTR_PLAIN_PROCESS = "data-maid-plain-process";
		const ATTR_SIDEBAR_LACE = "data-maid-sidebar-lace";
		/** Written on body by character-fit.ts while the pair does not fit side by side. */
		const ATTR_CROWDED = "data-maid-figures-crowded";
		const MODEL_TRIGGER = "[data-composer-card] button[aria-haspopup='menu']";
		const MODEL_LABEL = "[data-composer-card] [data-slot='conversation.input.model.label']";
		const COMPOSER_MODES = /* @__PURE__ */ new Set([
			"persistent",
			"scroll",
			"bottom",
			"capsule"
		]);
		const WORKSPACE_ROW_HEIGHT_DEFAULT = 54;
		const WORKSPACE_ROW_HEIGHT_MIN = 22;
		const WORKSPACE_ROW_HEIGHT_MAX = 54;
		const WORKSPACE_ROW_HEIGHT_PROPERTY = "--maid-workspace-row-height";
		/** Restore the original inline value and priority only while this writer owns it. */
		var SkinPropertyProjector = class {
			root;
			originals = /* @__PURE__ */ new Map();
			owned = /* @__PURE__ */ new Map();
			constructor(root = document.documentElement) {
				this.root = root;
			}
			set(name, value) {
				if (!this.originals.has(name)) this.originals.set(name, {
					value: this.root.style.getPropertyValue(name),
					priority: this.root.style.getPropertyPriority(name)
				});
				this.root.style.setProperty(name, value);
				this.owned.set(name, value);
			}
			release() {
				for (const [name, original] of this.originals) if (this.root.style.getPropertyValue(name) === this.owned.get(name) && this.root.style.getPropertyPriority(name) === "") {
					if (original.value === "") this.root.style.removeProperty(name);
					else this.root.style.setProperty(name, original.value, original.priority);
				}
				this.originals.clear();
				this.owned.clear();
			}
		};
		function workspaceRowHeight(value) {
			if (typeof value !== "number" || !Number.isFinite(value)) return WORKSPACE_ROW_HEIGHT_DEFAULT;
			return Math.min(WORKSPACE_ROW_HEIGHT_MAX, Math.max(WORKSPACE_ROW_HEIGHT_MIN, Math.round(value)));
		}
		function sceneBrightness(value) {
			return String(Math.min(100, Math.max(60, typeof value === "number" && Number.isFinite(value) ? value : 80)) / 100);
		}
		/**
		* The lineup is DeepSeek Flash and DeepSeek Pro, so the display name only
		* decides which side the artwork sits on. Both families carry vision, so the
		* glasses artwork is a separate switch (`flashGlasses`), not a `vision` match.
		*/
		function modelFamily(name) {
			const compact = name.toLowerCase().replace(/[^a-z0-9]/g, "");
			if (!compact.includes("deepseek")) return null;
			if (compact.includes("pro")) return "pro";
			if (compact.includes("flash")) return "flash";
			return null;
		}
		/** Expose controls and keep every resulting DOM mutation skin-owned. */
		function installMaidCustomization(root = document.documentElement) {
			const projector = new SkinAttributeProjector(root);
			const properties = new SkinPropertyProjector(root);
			let observer;
			let frame;
			let activeState = null;
			let mobile = matchesMobile(window);
			let shown;
			/** The maid drawn for the current stretch of non-DeepSeek models. */
			let drawn;
			const synchronizeModel = () => {
				let family = null;
				for (const trigger of document.querySelectorAll(MODEL_TRIGGER)) {
					family = modelFamily(`${trigger.title} ${trigger.getAttribute("aria-label") ?? ""} ${trigger.textContent ?? ""}`);
					if (family !== null) break;
				}
				if (family !== null) {
					drawn = void 0;
					shown = family;
				} else if (document.querySelector(MODEL_LABEL)?.textContent?.trim()) {
					drawn ??= Math.random() < .5 ? "pro" : "flash";
					shown = drawn;
				}
				if (shown === void 0) projector.unset(ATTR_MODEL);
				else projector.set(ATTR_MODEL, shown);
				const glasses = activeState?.values.flashGlasses === true && shown === "flash" && drawn === void 0;
				projector.set(ATTR_FLASH_GLASSES, glasses ? "on" : "off");
			};
			const scheduleModelSync = () => {
				if (frame !== void 0) return;
				frame = requestAnimationFrame(() => {
					frame = void 0;
					synchronizeModel();
				});
			};
			const startModelObserver = () => {
				if (observer !== void 0) return;
				observer = new MutationObserver((records) => {
					if (records.some((record) => {
						const element = record.target instanceof Element ? record.target : void 0;
						if (record.type === "childList" && element?.closest("[data-composer-input]")) return false;
						if (record.type === "attributes") return element?.matches("button[aria-haspopup='menu']") === true;
						if (element?.closest("[data-composer-card] button[aria-haspopup='menu']")) return true;
						return [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof Element && (node.matches("[data-composer-card], button[aria-haspopup='menu']") || node.querySelector("[data-composer-card], button[aria-haspopup='menu']")));
					})) scheduleModelSync();
				});
				observer.observe(document.body, {
					attributes: true,
					attributeFilter: ["aria-label", "title"],
					childList: true,
					subtree: true
				});
			};
			const stopModelObserver = () => {
				observer?.disconnect();
				observer = void 0;
				if (frame !== void 0) cancelAnimationFrame(frame);
				frame = void 0;
				shown = void 0;
				projector.release(ATTR_MODEL);
				projector.set(ATTR_FLASH_GLASSES, "off");
			};
			const synchronizeModelMode = () => {
				if (activeState === null) return;
				const { artwork, modelExit, flashGlasses } = activeState.values;
				const single = mobile || modelExit === true;
				projector.set(ATTR_MODEL_EXIT, single ? "enabled" : "disabled");
				const crowded = document.body.hasAttribute(ATTR_CROWDED);
				if (artwork === true && (single || crowded || flashGlasses === true)) {
					startModelObserver();
					synchronizeModel();
				} else stopModelObserver();
			};
			const crowdedObserver = new MutationObserver(synchronizeModelMode);
			const onResize = () => {
				const nextMobile = matchesMobile(window);
				if (mobile === nextMobile) return;
				mobile = nextMobile;
				synchronizeModelMode();
			};
			const apply = (state) => {
				if (state === null) {
					window.removeEventListener("resize", onResize);
					crowdedObserver.disconnect();
					activeState = null;
					stopModelObserver();
					projector.release();
					properties.release();
					return;
				}
				if (activeState === null) {
					window.addEventListener("resize", onResize);
					crowdedObserver.observe(document.body, {
						attributes: true,
						attributeFilter: [ATTR_CROWDED]
					});
				}
				activeState = state;
				mobile = matchesMobile(window);
				const artwork = state.values.artwork === true;
				const scheduleVisible = state.visibility.sfwMode !== false;
				projector.set(ATTR_ART, artwork && scheduleVisible ? "visible" : "hidden");
				projector.set(ATTR_FONT, state.values.font === "serif" ? "serif" : "system");
				projector.set(ATTR_WORKSPACE_FONT, state.values.workspaceFont === "system" ? "system" : "serif");
				synchronizeModelMode();
				const composer = state.values.composerVisibility;
				projector.set(ATTR_COMPOSER_MODE, typeof composer === "string" && COMPOSER_MODES.has(composer) ? composer : "persistent");
				projector.set(ATTR_COMPOSER_EMBEDDED, state.values.composerEmbedded === true ? "on" : "off");
				properties.set(WORKSPACE_ROW_HEIGHT_PROPERTY, `${workspaceRowHeight(state.values.workspaceRowHeight)}px`);
				properties.set("--maid-scene-brightness-light", sceneBrightness(state.values.sceneBrightnessLight));
				projector.set(ATTR_PLAIN_PROCESS, state.values.plainProcess === true ? "on" : "off");
				projector.set(ATTR_SIDEBAR_LACE, state.values.sidebarLace === false ? "off" : "on");
			};
			return exposeSkinCustomization({
				protocol: 2,
				skinId: "maid-atelier",
				title: "深海女仆工坊",
				titleEn: "Abyssal Maid Atelier",
				groups: [
					{
						key: "artwork",
						label: "立绘",
						labelEn: "Artwork"
					},
					{
						key: "appearance",
						label: "外观",
						labelEn: "Appearance"
					},
					{
						key: "sidebar",
						label: "侧栏",
						labelEn: "Sidebar"
					},
					{
						key: "composer",
						label: "输入框",
						labelEn: "Composer"
					}
				],
				settings: [
					{
						key: "artwork",
						group: "artwork",
						type: "boolean",
						label: "显示女仆立绘",
						labelEn: "Show the maid artwork",
						defaultValue: true
					},
					{
						key: "modelExit",
						group: "artwork",
						type: "boolean",
						label: "只显示所选模型的女仆",
						labelEn: "Only the maid for the selected model",
						description: "宽度放不下两位时始终如此。",
						descriptionEn: "Always the case when there is no room for both.",
						defaultValue: false,
						visibleWhen: {
							key: "artwork",
							values: [true]
						}
					},
					{
						key: "flashGlasses",
						group: "artwork",
						type: "boolean",
						label: "🧐",
						labelEn: "🧐",
						defaultValue: false,
						visibleWhen: {
							key: "artwork",
							values: [true]
						}
					},
					{
						key: "sfwMode",
						group: "artwork",
						type: "visibility-schedule",
						label: "定时隐藏立绘",
						labelEn: "Hide the artwork on a schedule",
						defaultValue: {
							enabled: false,
							outside: "visible",
							ranges: []
						},
						visibleWhen: {
							key: "artwork",
							values: [true]
						}
					},
					{
						key: "sceneBrightnessLight",
						group: "appearance",
						type: "range",
						label: "浅色背景亮度",
						labelEn: "Light background brightness",
						defaultValue: 80,
						min: 60,
						max: 100,
						step: 1,
						unit: "%"
					},
					{
						key: "plainProcess",
						group: "appearance",
						type: "boolean",
						label: "简洁过程行",
						labelEn: "Plain process rows",
						description: "浅色主题下去掉过程行的底色。",
						descriptionEn: "Drop the process row background in the light theme.",
						defaultValue: false
					},
					{
						key: "font",
						group: "appearance",
						type: "select",
						label: "对话字体",
						labelEn: "Conversation font",
						defaultValue: "system",
						options: [{
							value: "system",
							label: "系统无衬线",
							labelEn: "System sans"
						}, {
							value: "serif",
							label: "Georgia 衬线",
							labelEn: "Georgia serif"
						}]
					},
					{
						key: "sidebarLace",
						group: "sidebar",
						type: "boolean",
						label: "侧栏花边",
						labelEn: "Sidebar lace",
						description: "侧栏底部的 U 形花边和列表渐隐。",
						descriptionEn: "The U-shaped lace and list fade at the bottom of the sidebar.",
						defaultValue: true
					},
					{
						key: "workspaceRowHeight",
						group: "sidebar",
						type: "range",
						control: "stepper",
						label: "工作区横幅高度",
						labelEn: "Workspace banner height",
						description: "只影响工作区，不影响会话。",
						descriptionEn: "Workspaces only; conversations keep their height.",
						defaultValue: WORKSPACE_ROW_HEIGHT_DEFAULT,
						min: WORKSPACE_ROW_HEIGHT_MIN,
						max: WORKSPACE_ROW_HEIGHT_MAX,
						step: 1,
						unit: "px"
					},
					{
						key: "workspaceFont",
						group: "sidebar",
						type: "select",
						label: "侧栏字体",
						labelEn: "Sidebar font",
						defaultValue: "serif",
						options: [{
							value: "serif",
							label: "Georgia 衬线",
							labelEn: "Georgia serif"
						}, {
							value: "system",
							label: "系统无衬线",
							labelEn: "System sans"
						}],
						legacyValue: {
							key: "workspaceFont",
							map: { conversation: "system" }
						}
					},
					{
						key: "composerVisibility",
						group: "composer",
						type: "select",
						label: "显示方式",
						labelEn: "Visibility",
						defaultValue: "persistent",
						options: [
							{
								value: "persistent",
								label: "始终显示",
								labelEn: "Always visible"
							},
							{
								value: "scroll",
								label: "上滚时隐藏",
								labelEn: "Hide on scroll up"
							},
							{
								value: "bottom",
								label: "只在底部显示",
								labelEn: "Only at the bottom"
							},
							{
								value: "capsule",
								label: "空闲时收起为胶囊",
								labelEn: "Collapse to a capsule when idle"
							}
						],
						legacyValue: [{
							key: "composerBottomOnly",
							map: { true: "bottom" }
						}, {
							key: "composerMode",
							map: {
								persistent: "persistent",
								scroll: "scroll",
								capsule: "capsule"
							}
						}]
					},
					{
						key: "composerEmbedded",
						group: "composer",
						type: "boolean",
						label: "侧栏对话同样生效",
						labelEn: "Apply to side conversations",
						description: "子智能体侧栏和代码评审里的对话也按上面的方式显示输入框。",
						descriptionEn: "The subagent sidebar and code review conversations follow the same visibility.",
						defaultValue: false,
						visibleWhen: {
							key: "composerVisibility",
							values: [
								"scroll",
								"bottom",
								"capsule"
							]
						}
					}
				],
				apply
			});
		}
		//#endregion
		//#region src/client/boot-error.ts
		const BOOT_SELECTOR = "[data-dsh-boot]";
		const ERROR_ATTRIBUTE = "data-maid-boot-error";
		const leases = /* @__PURE__ */ new WeakMap();
		/** Decorate the kernel-owned failure page without replacing its diagnostics. */
		function installMaidBootError() {
			const owner = Symbol("maid-boot-error");
			const owned = /* @__PURE__ */ new Set();
			let observer;
			const release = (element) => {
				owned.delete(element);
				const lease = leases.get(element);
				if (!lease || !lease.owners.delete(owner) || lease.owners.size > 0) return;
				leases.delete(element);
				if (element.getAttribute(ERROR_ATTRIBUTE) !== "") return;
				if (lease.original === null) element.removeAttribute(ERROR_ATTRIBUTE);
				else element.setAttribute(ERROR_ATTRIBUTE, lease.original);
			};
			const synchronize = () => {
				const failed = /* @__PURE__ */ new Set();
				for (const boot of document.querySelectorAll(BOOT_SELECTOR)) {
					if (![...boot.querySelectorAll("div")].some((element) => element.childElementCount === 0 && element.textContent === "Failed to load plugins")) continue;
					failed.add(boot);
					if (owned.has(boot)) continue;
					let lease = leases.get(boot);
					if (!lease) {
						lease = {
							original: boot.getAttribute(ERROR_ATTRIBUTE),
							owners: /* @__PURE__ */ new Set()
						};
						leases.set(boot, lease);
					}
					lease.owners.add(owner);
					owned.add(boot);
					boot.setAttribute(ERROR_ATTRIBUTE, "");
				}
				for (const element of owned) if (!failed.has(element)) release(element);
			};
			const dispose = () => {
				observer?.disconnect();
				for (const element of owned) release(element);
			};
			try {
				observer = new MutationObserver((records) => {
					if (records.some((record) => {
						if ((record.target instanceof Element ? record.target : record.target.parentElement)?.closest(BOOT_SELECTOR)) return true;
						return [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof Element && (node.matches(BOOT_SELECTOR) || node.querySelector(BOOT_SELECTOR)));
					})) synchronize();
				});
				observer.observe(document.documentElement, {
					childList: true,
					subtree: true,
					characterData: true
				});
				synchronize();
				return dispose;
			} catch (error) {
				dispose();
				throw error;
			}
		}
		//#endregion
		//#region src/client/boot-error-art.generated.ts
		const MAID_BOOT_ERROR_LEFT = skinAssetUrl("4386aee80ebaa41f926096ae9e0378b08dbd3eaaa2ad6646ff8f50a3f480a7a9.webp");
		const MAID_BOOT_ERROR_RIGHT = skinAssetUrl("1183d4d3a2b122078d09b1d9c97e085696ae214694399f14ce407fc21d8f1ec1.webp");
		//#endregion
		//#region ../shared/attribute-lease.ts
		const attributeLeases = /* @__PURE__ */ new WeakMap();
		/** Ref-count a skin-owned attribute write so repeated activation and disposal
		* restore only the owner that is actually leaving. */
		function setLeasedAttribute(element, attribute, owner, active) {
			let attributes = attributeLeases.get(element);
			let lease = attributes?.get(attribute);
			if (active) {
				if (attributes === void 0) {
					attributes = /* @__PURE__ */ new Map();
					attributeLeases.set(element, attributes);
				}
				if (lease === void 0) {
					lease = {
						originalValue: element.getAttribute(attribute),
						owners: /* @__PURE__ */ new Set()
					};
					attributes.set(attribute, lease);
				}
				lease.owners.add(owner);
				element.setAttribute(attribute, "");
				return;
			}
			if (lease === void 0 || attributes === void 0) return;
			lease.owners.delete(owner);
			if (lease.owners.size > 0) {
				element.setAttribute(attribute, "");
				return;
			}
			if (element.getAttribute(attribute) === "") {
				if (lease.originalValue === null) element.removeAttribute(attribute);
				else element.setAttribute(attribute, lease.originalValue);
			}
			attributes.delete(attribute);
			if (attributes.size === 0) attributeLeases.delete(element);
		}
		//#endregion
		//#region src/client/table-card.ts
		const MAID_TABLE_SELECTOR = ".md-table-wide";
		const SKIN_OWNER$1 = "maid-atelier";
		const EXPANDABLE_ATTRIBUTE = "data-maid-table-expandable";
		const OPEN_ATTRIBUTE = "data-maid-table-open";
		const CONTROL_ATTRIBUTE = "data-maid-table-expand";
		const FRAME_ATTRIBUTE = "data-maid-table-frame";
		const OVERLAY_ATTRIBUTE = "data-maid-table-lightbox";
		const MODAL_DIALOG_SELECTOR = "[role='dialog'][aria-modal='true']";
		const ASSISTANT_STEP_SELECTOR$1 = "[data-chat-flow-kind='assistant-step']";
		const MARKDOWN_CONTAINER_SELECTOR = "div[class*='markdown']";
		const EXPANDED_HORIZONTAL_CHROME = 96;
		const EXPANDED_MIN_WIDTH = 560;
		const LIGHTBOX_EDGE_GAP = 56;
		const controlLeases = /* @__PURE__ */ new WeakMap();
		/** Labels follow the host language at the moment each control is created. */
		function tableLabel(zh, en) {
			return (document.documentElement.lang || navigator.language || "en").toLowerCase().startsWith("zh") ? zh : en;
		}
		function acquireControl(wrapper, owner, activate) {
			let lease = controlLeases.get(wrapper);
			if (lease === void 0) {
				const button = document.createElement("button");
				button.type = "button";
				button.setAttribute(CONTROL_ATTRIBUTE, "");
				button.dataset.skinOwner = SKIN_OWNER$1;
				button.setAttribute("aria-label", tableLabel("展开表格预览", "Expand table preview"));
				button.title = button.getAttribute("aria-label");
				const owners = /* @__PURE__ */ new Map();
				const onClick = (event) => {
					if (!wrapper.hasAttribute(EXPANDABLE_ATTRIBUTE)) return;
					const current = Array.from(owners.values()).at(-1);
					if (current === void 0) return;
					event.stopPropagation();
					current();
				};
				button.addEventListener("click", onClick);
				lease = {
					button,
					owners,
					onClick
				};
				controlLeases.set(wrapper, lease);
			}
			lease.owners.set(owner, activate);
			try {
				if (lease.button.parentElement !== wrapper) wrapper.append(lease.button);
			} catch (error) {
				releaseControl(wrapper, owner);
				throw error;
			}
			return lease.button;
		}
		function releaseControl(wrapper, owner) {
			const lease = controlLeases.get(wrapper);
			if (lease === void 0) return;
			lease.owners.delete(owner);
			if (lease.owners.size > 0) return;
			lease.button.removeEventListener("click", lease.onClick);
			lease.button.remove();
			controlLeases.delete(wrapper);
		}
		function isForeignModalDialog(element) {
			return element.matches(MODAL_DIALOG_SELECTOR) && !element.hasAttribute(OVERLAY_ATTRIBUTE) && element.closest(`[${OVERLAY_ATTRIBUTE}]`) === null;
		}
		function findBubble(wrapper) {
			const assistantStep = wrapper.closest(ASSISTANT_STEP_SELECTOR$1);
			const markdown = wrapper.closest(MARKDOWN_CONTAINER_SELECTOR);
			if (assistantStep !== null && markdown !== null && assistantStep.contains(markdown)) return markdown;
			return wrapper.parentElement;
		}
		function contentWidth(element) {
			if (element === null || element.clientWidth <= 0) return 0;
			const style = getComputedStyle(element);
			const start = Number.parseFloat(style.paddingLeft) || 0;
			const end = Number.parseFloat(style.paddingRight) || 0;
			return Math.max(0, element.clientWidth - start - end);
		}
		function contentInlineSize(entry) {
			return entry.contentBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
		}
		function borderInlineSize(entry) {
			return entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
		}
		/**
		* Install the wide-table geometry pass on the current body. Idempotent per
		* call; every observer and mutation is torn down by the returned disposer.
		*/
		function installMaidTableCards(_ctx) {
			const owner = Symbol("maid-table-card-activation");
			const bindings = /* @__PURE__ */ new Map();
			const candidates = /* @__PURE__ */ new Map();
			const resizeTargets = /* @__PURE__ */ new Map();
			let observer;
			let resizeObserver;
			let overlay;
			const closingOverlays = /* @__PURE__ */ new Map();
			const closeOverlay = (immediate = false) => {
				if (overlay === void 0) return;
				const { root, source, onClick, onKeyDown } = overlay;
				overlay = void 0;
				setLeasedAttribute(source, OPEN_ATTRIBUTE, owner, false);
				root.removeEventListener("click", onClick);
				document.removeEventListener("keydown", onKeyDown);
				if (immediate) {
					root.remove();
					return;
				}
				root.dataset.maidTableClosing = "";
				const timer = window.setTimeout(() => {
					closingOverlays.delete(root);
					root.remove();
				}, 180);
				closingOverlays.set(root, timer);
			};
			const deactivate = (wrapper) => {
				if (overlay?.source === wrapper) closeOverlay(true);
				const binding = bindings.get(wrapper);
				if (binding !== void 0) {
					wrapper.removeEventListener("scroll", binding.onScroll);
					releaseControl(wrapper, owner);
					bindings.delete(wrapper);
				}
				setLeasedAttribute(wrapper, FRAME_ATTRIBUTE, owner, false);
				setLeasedAttribute(wrapper, EXPANDABLE_ATTRIBUTE, owner, false);
				setLeasedAttribute(wrapper, OPEN_ATTRIBUTE, owner, false);
			};
			const watch = (wrapper, target) => {
				if (resizeObserver === void 0 || target === null) return;
				let wrappers = resizeTargets.get(target);
				if (wrappers === void 0) {
					wrappers = /* @__PURE__ */ new Set();
					resizeTargets.set(target, wrappers);
					resizeObserver.observe(target);
				}
				wrappers.add(wrapper);
			};
			const unwatch = (wrapper, target) => {
				if (target === null) return;
				const wrappers = resizeTargets.get(target);
				if (wrappers === void 0) return;
				wrappers.delete(wrapper);
				if (wrappers.size > 0) return;
				resizeTargets.delete(target);
				resizeObserver?.unobserve(target);
			};
			const removeClosingOverlays = () => {
				for (const [root, timer] of closingOverlays) {
					clearTimeout(timer);
					root.remove();
				}
				closingOverlays.clear();
			};
			const hasForeignModalDialog = () => {
				return Array.from(document.querySelectorAll(MODAL_DIALOG_SELECTOR)).some(isForeignModalDialog);
			};
			const openOverlay = (wrapper) => {
				closeOverlay(true);
				removeClosingOverlays();
				if (hasForeignModalDialog()) return;
				const root = document.createElement("div");
				root.setAttribute(OVERLAY_ATTRIBUTE, "");
				root.dataset.skinOwner = SKIN_OWNER$1;
				root.setAttribute("role", "dialog");
				root.setAttribute("aria-modal", "true");
				const backdrop = document.createElement("div");
				backdrop.dataset.maidTableBackdrop = "";
				const panel = document.createElement("div");
				panel.dataset.maidTablePanel = "";
				const naturalWidth = wrapper.querySelector("table")?.scrollWidth ?? wrapper.scrollWidth;
				const availableWidth = Math.max(EXPANDED_MIN_WIDTH, window.innerWidth - LIGHTBOX_EDGE_GAP);
				const targetWidth = Math.min(availableWidth, Math.max(EXPANDED_MIN_WIDTH, Math.ceil(naturalWidth + EXPANDED_HORIZONTAL_CHROME)));
				panel.style.setProperty("--maid-table-expanded-width", `${targetWidth}px`);
				const close = document.createElement("button");
				close.type = "button";
				close.dataset.maidTableClose = "";
				close.setAttribute("aria-label", tableLabel("关闭展开表格", "Close expanded table"));
				const scroller = document.createElement("div");
				scroller.dataset.maidTableExpandedScroller = "";
				scroller.className = wrapper.closest(MARKDOWN_CONTAINER_SELECTOR)?.className ?? "";
				const clone = wrapper.cloneNode(true);
				clone.classList.remove("md-table-wide");
				clone.removeAttribute(FRAME_ATTRIBUTE);
				clone.removeAttribute(EXPANDABLE_ATTRIBUTE);
				clone.removeAttribute(OPEN_ATTRIBUTE);
				clone.removeAttribute("tabindex");
				clone.removeAttribute("aria-label");
				clone.querySelector(`[${CONTROL_ATTRIBUTE}]`)?.remove();
				clone.dataset.maidTableExpanded = "";
				scroller.append(clone);
				panel.append(close, scroller);
				root.append(backdrop, panel);
				const onClick = (event) => {
					const target = event.target;
					if (target instanceof Element && (target.closest("[data-maid-table-close]") !== null || target.hasAttribute("data-maid-table-backdrop"))) closeOverlay();
				};
				const onKeyDown = (event) => {
					if (event.key === "Escape") closeOverlay();
				};
				root.addEventListener("click", onClick);
				document.addEventListener("keydown", onKeyDown);
				document.body.append(root);
				setLeasedAttribute(wrapper, OPEN_ATTRIBUTE, owner, true);
				overlay = {
					root,
					source: wrapper,
					onClick,
					onKeyDown
				};
				close.focus({ preventScroll: true });
			};
			const activate = (wrapper) => {
				if (bindings.has(wrapper)) {
					setLeasedAttribute(wrapper, FRAME_ATTRIBUTE, owner, true);
					setLeasedAttribute(wrapper, EXPANDABLE_ATTRIBUTE, owner, true);
					return;
				}
				const button = acquireControl(wrapper, owner, () => openOverlay(wrapper));
				const onScroll = () => {
					button.style.translate = `${wrapper.scrollLeft}px 0px`;
				};
				bindings.set(wrapper, {
					button,
					onScroll
				});
				try {
					setLeasedAttribute(wrapper, FRAME_ATTRIBUTE, owner, true);
					setLeasedAttribute(wrapper, EXPANDABLE_ATTRIBUTE, owner, true);
					wrapper.addEventListener("scroll", onScroll, { passive: true });
					onScroll();
				} catch (error) {
					deactivate(wrapper);
					throw error;
				}
			};
			const refreshCandidate = (wrapper) => {
				const candidate = candidates.get(wrapper);
				if (candidate === void 0) return void 0;
				const bubble = findBubble(wrapper);
				if (bubble !== candidate.bubble) {
					unwatch(wrapper, candidate.bubble);
					candidate.bubble = bubble;
					candidate.availableWidth = contentWidth(bubble);
					watch(wrapper, bubble);
				}
				const table = wrapper.querySelector("table");
				if (table !== candidate.table) {
					unwatch(wrapper, candidate.table ?? null);
					candidate.table = table;
					candidate.naturalWidth = table?.scrollWidth ?? wrapper.scrollWidth;
					watch(wrapper, table);
				}
				return candidate;
			};
			const untrack = (wrapper) => {
				const candidate = candidates.get(wrapper);
				if (candidate === void 0) return;
				deactivate(wrapper);
				unwatch(wrapper, candidate.bubble);
				unwatch(wrapper, candidate.table ?? null);
				candidates.delete(wrapper);
			};
			const reconcile = (wrapper) => {
				if (!wrapper.isConnected) {
					untrack(wrapper);
					return;
				}
				const candidate = candidates.get(wrapper);
				if (candidate === void 0) return;
				if (candidate.availableWidth > 0 && candidate.naturalWidth > candidate.availableWidth + 1) activate(wrapper);
				else deactivate(wrapper);
			};
			const track = (wrapper) => {
				if (wrapper.closest(`[${OVERLAY_ATTRIBUTE}]`) !== null) return;
				if (candidates.has(wrapper)) {
					refreshCandidate(wrapper);
					reconcile(wrapper);
					return;
				}
				candidates.set(wrapper, {
					bubble: null,
					table: void 0,
					availableWidth: 0,
					naturalWidth: 0
				});
				try {
					refreshCandidate(wrapper);
					reconcile(wrapper);
				} catch (error) {
					untrack(wrapper);
					throw error;
				}
			};
			const runtime = { dispose() {
				closeOverlay(true);
				removeClosingOverlays();
				observer?.disconnect();
				resizeObserver?.disconnect();
				for (const wrapper of [...candidates.keys()]) untrack(wrapper);
				resizeTargets.clear();
				resizeObserver = void 0;
				bindings.clear();
				candidates.clear();
			} };
			try {
				if (typeof ResizeObserver !== "undefined") resizeObserver = new ResizeObserver((entries) => {
					const affected = /* @__PURE__ */ new Set();
					for (const entry of entries) {
						const wrappers = resizeTargets.get(entry.target);
						if (wrappers === void 0) continue;
						for (const wrapper of wrappers) {
							const candidate = candidates.get(wrapper);
							if (candidate === void 0) continue;
							if (entry.target === candidate.bubble) candidate.availableWidth = contentInlineSize(entry);
							if (entry.target === candidate.table) candidate.naturalWidth = borderInlineSize(entry);
							affected.add(wrapper);
						}
					}
					affected.forEach(reconcile);
				});
				observer = new MutationObserver((records) => {
					let sawForeignModal = false;
					const refresh = /* @__PURE__ */ new Set();
					const removed = /* @__PURE__ */ new Set();
					for (const record of records) {
						if (record.target instanceof HTMLElement) {
							const wrapper = record.target.matches(".md-table-wide") ? record.target : record.target.closest(MAID_TABLE_SELECTOR);
							if (wrapper !== null && candidates.has(wrapper)) {
								const binding = bindings.get(wrapper);
								if (binding !== void 0 && binding.button.parentElement !== wrapper) wrapper.append(binding.button);
								refresh.add(wrapper);
							}
						}
						for (const node of record.addedNodes) {
							if (!(node instanceof Element)) continue;
							if (isForeignModalDialog(node) || Array.from(node.querySelectorAll(MODAL_DIALOG_SELECTOR)).some(isForeignModalDialog)) sawForeignModal = true;
							if (node.matches(".md-table-wide")) track(node);
							else if (node.querySelectorAll(".md-table-wide").length > 0) node.querySelectorAll(MAID_TABLE_SELECTOR).forEach(track);
						}
						for (const node of record.removedNodes) {
							if (!(node instanceof Element)) continue;
							if (node.matches(".md-table-wide")) removed.add(node);
							node.querySelectorAll(MAID_TABLE_SELECTOR).forEach((wrapper) => removed.add(wrapper));
						}
					}
					for (const wrapper of removed) if (!wrapper.isConnected) untrack(wrapper);
					for (const wrapper of refresh) if (wrapper.isConnected) {
						const candidate = candidates.get(wrapper);
						const table = wrapper.querySelector("table");
						if (candidate !== void 0 && table !== candidate.table) {
							refreshCandidate(wrapper);
							reconcile(wrapper);
						}
					}
					if (sawForeignModal && overlay !== void 0) closeOverlay(true);
				});
				observer.observe(document.body, {
					childList: true,
					subtree: true
				});
				document.querySelectorAll(MAID_TABLE_SELECTOR).forEach(track);
				return runtime;
			} catch (error) {
				runtime.dispose();
				throw error;
			}
		}
		//#endregion
		//#region src/client/markdown-width.ts
		const MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE = "data-maid-markdown-full-width";
		const ASSISTANT_STEP_SELECTOR = "[data-chat-flow-kind='assistant-step']";
		const MARKDOWN_SELECTOR = `${ASSISTANT_STEP_SELECTOR} > * > * > * > div[class*='markdown']`;
		const COMPACT_TAG_NAMES = /* @__PURE__ */ new Set([
			"a",
			"abbr",
			"b",
			"bdi",
			"bdo",
			"blockquote",
			"br",
			"cite",
			"code",
			"data",
			"dd",
			"del",
			"dfn",
			"dl",
			"dt",
			"em",
			"h1",
			"h2",
			"h3",
			"h4",
			"h5",
			"h6",
			"hr",
			"i",
			"ins",
			"kbd",
			"li",
			"mark",
			"ol",
			"p",
			"pre",
			"q",
			"rp",
			"rt",
			"ruby",
			"s",
			"samp",
			"small",
			"span",
			"strong",
			"sub",
			"sup",
			"time",
			"u",
			"ul",
			"var",
			"wbr"
		]);
		const NON_CONTAINER_MEDIA_AND_TABLE_TAGS = /* @__PURE__ */ new Set([
			"caption",
			"col",
			"colgroup",
			"figcaption",
			"img",
			"picture",
			"source",
			"tbody",
			"td",
			"tfoot",
			"th",
			"thead",
			"tr"
		]);
		const XHTML_NAMESPACE = "http://www.w3.org/1999/xhtml";
		const SIZE_CONTAINER_TYPES = /* @__PURE__ */ new Set(["size", "inline-size"]);
		const SIZE_CONTAIN_VALUES = /* @__PURE__ */ new Set([
			"size",
			"inline-size",
			"strict"
		]);
		function isCompactElement(element) {
			if (element.namespaceURI !== XHTML_NAMESPACE) return true;
			const tag = element.tagName.toLowerCase();
			if (tag === "input") return element.getAttribute("type")?.toLowerCase() === "checkbox";
			if (COMPACT_TAG_NAMES.has(tag)) return true;
			if (NON_CONTAINER_MEDIA_AND_TABLE_TAGS.has(tag)) {
				const styleAttr = element.getAttribute("style");
				if (!(styleAttr !== null && /contain/i.test(styleAttr)) && !element.hasAttribute("class")) return true;
			}
			return false;
		}
		function hasCandidateElement(root, includeRoot) {
			if (includeRoot && !isCompactElement(root)) return true;
			for (const element of root.querySelectorAll("*")) if (!isCompactElement(element)) return true;
			return false;
		}
		function hasToken(value, tokens) {
			return value.split(/\s+/).some((token) => tokens.has(token));
		}
		/** Only size containment drops intrinsic width: `scroll-state` containers and
		* `contain: content` keep it, while `contain: strict` implies size. */
		function hasSizeContainment(element, cache, epoch) {
			const className = element.className instanceof SVGAnimatedString ? element.className.baseVal : String(element.className ?? "");
			const styleAttr = element.getAttribute("style");
			const cached = cache.get(element);
			if (cached !== void 0 && cached.epoch === epoch && cached.className === className && cached.styleAttr === styleAttr) return cached.result;
			const view = element.ownerDocument.defaultView;
			if (view === null) return false;
			const style = view.getComputedStyle(element);
			const result = hasToken(style.getPropertyValue("container-type"), SIZE_CONTAINER_TYPES) || hasToken(style.getPropertyValue("contain"), SIZE_CONTAIN_VALUES);
			cache.set(element, {
				className,
				styleAttr,
				epoch,
				result
			});
			return result;
		}
		function hasSizeContainedElement(root, includeRoot, cache, epoch) {
			if (includeRoot && !isCompactElement(root) && hasSizeContainment(root, cache, epoch)) return true;
			for (const element of root.querySelectorAll("*")) if (!isCompactElement(element) && hasSizeContainment(element, cache, epoch)) return true;
			return false;
		}
		function intersectsAssistantStep(node) {
			return node.closest(ASSISTANT_STEP_SELECTOR) !== null || node.querySelector(ASSISTANT_STEP_SELECTOR) !== null;
		}
		function markdownRootsWithin(node) {
			const roots = [];
			if (node.matches(MARKDOWN_SELECTOR)) roots.push(node);
			node.querySelectorAll(MARKDOWN_SELECTOR).forEach((root) => roots.push(root));
			return roots;
		}
		function installMaidMarkdownWidth(_ctx) {
			const owner = Symbol("maid-markdown-width");
			const wideRoots = /* @__PURE__ */ new Set();
			const pendingRoots = /* @__PURE__ */ new Set();
			const sizedRoots = /* @__PURE__ */ new Set();
			const observedWidths = /* @__PURE__ */ new WeakMap();
			const containmentCache = /* @__PURE__ */ new WeakMap();
			let styleEpoch = 0;
			let lastStyleSheetCount = typeof document !== "undefined" ? document.styleSheets.length : 0;
			let observer;
			let resizeObserver;
			let scheduled;
			let scheduledWithAnimationFrame = false;
			const write = (root, active) => {
				setLeasedAttribute(root, MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE, owner, active);
				if (active) wideRoots.add(root);
				else wideRoots.delete(root);
			};
			const watchWidth = (root, watch) => {
				if (resizeObserver === void 0 || watch === sizedRoots.has(root)) return;
				if (watch) {
					sizedRoots.add(root);
					resizeObserver.observe(root);
				} else {
					sizedRoots.delete(root);
					resizeObserver.unobserve(root);
					observedWidths.delete(root);
				}
			};
			const flushPending = () => {
				scheduled = void 0;
				const roots = [...pendingRoots];
				pendingRoots.clear();
				if (roots.length === 0) return;
				const currentSheetCount = document.styleSheets.length;
				if (currentSheetCount !== lastStyleSheetCount) {
					lastStyleSheetCount = currentSheetCount;
					styleEpoch++;
				}
				const updates = [];
				for (const root of roots) {
					if (!root.isConnected || !root.matches(MARKDOWN_SELECTOR)) {
						updates.push({
							root,
							wide: false,
							watch: false
						});
						continue;
					}
					const wide = hasSizeContainedElement(root, false, containmentCache, styleEpoch);
					const watch = !wide && hasCandidateElement(root, false);
					updates.push({
						root,
						wide,
						watch
					});
				}
				for (const { root, wide, watch } of updates) {
					write(root, wide);
					watchWidth(root, watch);
				}
			};
			const scheduleFlush = () => {
				if (scheduled !== void 0) return;
				if (typeof requestAnimationFrame === "function") {
					scheduledWithAnimationFrame = true;
					scheduled = requestAnimationFrame(flushPending);
				} else {
					scheduledWithAnimationFrame = false;
					scheduled = setTimeout(flushPending, 0);
				}
			};
			const cancelFlush = () => {
				if (scheduled === void 0) return;
				if (scheduledWithAnimationFrame) cancelAnimationFrame(scheduled);
				else clearTimeout(scheduled);
				scheduled = void 0;
				pendingRoots.clear();
			};
			const queueScan = (root) => {
				if (!root.isConnected) {
					write(root, false);
					return;
				}
				pendingRoots.add(root);
				scheduleFlush();
			};
			const scanAddedNode = (node) => {
				const roots = markdownRootsWithin(node);
				if (roots.length > 0) {
					roots.forEach(queueScan);
					return;
				}
				const root = node.closest(MARKDOWN_SELECTOR);
				if (root === null || wideRoots.has(root) || !hasCandidateElement(node, true)) return;
				queueScan(root);
			};
			const scanRemovedNode = (node, target) => {
				if (!hasCandidateElement(node, true) || target === void 0) return;
				const root = target.closest(MARKDOWN_SELECTOR);
				if (root !== null) queueScan(root);
			};
			const scanAttributeTarget = (target) => {
				if (target.closest(ASSISTANT_STEP_SELECTOR) !== null) styleEpoch++;
				if (isCompactElement(target)) return;
				const root = target.closest(MARKDOWN_SELECTOR);
				if (root !== null) queueScan(root);
			};
			const releaseWatches = () => {
				resizeObserver?.disconnect();
				sizedRoots.clear();
			};
			try {
				if (typeof ResizeObserver === "function") resizeObserver = new ResizeObserver((entries) => {
					for (const entry of entries) {
						const root = entry.target;
						const width = entry.contentRect.width;
						const previous = observedWidths.get(root);
						observedWidths.set(root, width);
						if (previous !== width && !wideRoots.has(root)) {
							styleEpoch++;
							queueScan(root);
						}
					}
				});
				document.querySelectorAll(MARKDOWN_SELECTOR).forEach(queueScan);
				observer = new MutationObserver((records) => {
					for (const record of records) {
						const target = record.target instanceof Element ? record.target : void 0;
						if (record.type === "attributes") {
							if (target !== void 0) scanAttributeTarget(target);
							continue;
						}
						if (record.type !== "childList") continue;
						const targetInStep = target !== void 0 && target.closest(ASSISTANT_STEP_SELECTOR) !== null;
						for (const node of record.addedNodes) if (node instanceof Element && (targetInStep || intersectsAssistantStep(node))) scanAddedNode(node);
						for (const node of record.removedNodes) if (node instanceof Element && (targetInStep || intersectsAssistantStep(node))) scanRemovedNode(node, target);
					}
					for (const root of [...wideRoots]) if (!root.isConnected || !root.matches(MARKDOWN_SELECTOR)) write(root, false);
					for (const root of [...sizedRoots]) if (!root.isConnected || !root.matches(MARKDOWN_SELECTOR)) watchWidth(root, false);
				});
				observer.observe(document.body, {
					childList: true,
					subtree: true,
					attributes: true,
					attributeFilter: ["class", "style"]
				});
			} catch (error) {
				cancelFlush();
				observer?.disconnect();
				releaseWatches();
				for (const root of [...wideRoots]) write(root, false);
				throw error;
			}
			return { dispose() {
				cancelFlush();
				observer?.disconnect();
				releaseWatches();
				for (const root of [...wideRoots]) write(root, false);
				wideRoots.clear();
			} };
		}
		//#endregion
		//#region src/client/icon-art.generated.ts
		const SLEEPY_32 = skinAssetUrl("c033e0ef8cca6b516489f4e2aab05dac758c54ea3cf20f246412f08735c2d7fc.png");
		const DELIGHTED_32 = skinAssetUrl("98f0e13da2ecb0913739d6fbe83026b66746263a9c1dab006ef1b73279b7d8de.png");
		const DELIGHTED_192 = skinAssetUrl("c433e0bc2e5a36cc0022eb05150691986b5086b749ceacc556ab71359438d5c4.png");
		const DELIGHTED_512 = skinAssetUrl("06eaf23edd8d5efcf8dfd2ff573307d92ad4422f4a5c022064e9659d34258b8d.png");
		//#endregion
		//#region src/client/page-icons.ts
		const PAGE_ICON = [
			SLEEPY_32,
			DELIGHTED_32,
			skinAssetUrl("fe8e1db21924622a0a3a38bd8fde3197d0f0ef2ba2b48c4665f5569013cd4f1d.png")
		][Math.floor(Math.random() * 3)];
		const installations = /* @__PURE__ */ new WeakMap();
		function installMaidPageIcons(ctx) {
			ctx.effect(() => {
				const doc = document;
				let installation = installations.get(doc);
				if (installation === void 0) {
					installation = {
						users: 0,
						restore: mountPageIcons(doc)
					};
					installations.set(doc, installation);
				}
				const current = installation;
				current.users += 1;
				let active = true;
				return () => {
					if (!active) return;
					active = false;
					if (--current.users > 0) return;
					current.restore();
					installations.delete(doc);
				};
			}, "ui-skin-maid-atelier: page icons");
		}
		function mountPageIcons(doc) {
			const replaced = [];
			const owned = [];
			const restore = () => {
				for (const node of owned) node.remove();
				for (const { node, anchor } of replaced) if (anchor.parentNode !== null && !node.isConnected) anchor.replaceWith(node);
				else anchor.remove();
			};
			try {
				for (const node of doc.head.querySelectorAll("link[rel~=\"icon\"], link[rel=\"manifest\"]")) {
					const anchor = doc.createComment("maid-atelier: host icon");
					replaced.push({
						node,
						anchor
					});
					node.before(anchor);
					node.remove();
				}
				const append = (rel, href, type) => {
					const node = doc.createElement("link");
					owned.push(node);
					node.rel = rel;
					node.href = href;
					node.type = type;
					node.dataset.skinChrome = rel === "icon" ? "favicon" : "manifest";
					node.dataset.skinOwner = "maid-atelier";
					doc.head.append(node);
					return node;
				};
				append("icon", PAGE_ICON, "image/png").setAttribute("sizes", "32x32");
				const root = new URL("./", doc.baseURI).href;
				append("manifest", `data:application/manifest+json,${encodeURIComponent(JSON.stringify({
					id: root,
					name: "DeepSeek Harness",
					short_name: "DSH",
					start_url: root,
					scope: root,
					display: "standalone",
					icons: [{
						src: DELIGHTED_192,
						sizes: "192x192",
						type: "image/png",
						purpose: "any"
					}, {
						src: DELIGHTED_512,
						sizes: "512x512",
						type: "image/png",
						purpose: "any"
					}]
				}))}`, "application/manifest+json");
			} catch (error) {
				restore();
				throw error;
			}
			return restore;
		}
		//#endregion
		//#region ../shared/relational-markers.ts
		const claims = /* @__PURE__ */ new WeakMap();
		function acquire(element, attribute, owner) {
			let attributes = claims.get(element);
			if (!attributes) claims.set(element, attributes = /* @__PURE__ */ new Map());
			let claim = attributes.get(attribute);
			if (!claim) attributes.set(attribute, claim = {
				original: element.getAttribute(attribute),
				owners: /* @__PURE__ */ new Set()
			});
			claim.owners.add(owner);
			if (element.getAttribute(attribute) !== "") element.setAttribute(attribute, "");
		}
		function release(element, attribute, owner) {
			const attributes = claims.get(element);
			const claim = attributes?.get(attribute);
			if (!claim) return;
			claim.owners.delete(owner);
			if (claim.owners.size > 0) return;
			if (element.getAttribute(attribute) === "") {
				if (claim.original === null) element.removeAttribute(attribute);
				else element.setAttribute(attribute, claim.original);
			}
			attributes.delete(attribute);
		}
		/**
		* Non-subject :has() rules share a broad invalidation set in Chromium. Even a
		* hidden hero's `:has(...) > [class*=...]` can make an editor mutation restyle
		* the transcript. Project those predicates only inside their small UI scopes.
		*/
		function installRelationalMarkers(ctx, groups) {
			const states = groups.map((group) => ({
				group,
				roots: /* @__PURE__ */ new Map()
			}));
			let observer;
			const clear = (state, root) => {
				const current = state.roots.get(root);
				if (!current) return;
				current.matches.forEach((matches, i) => {
					for (const element of matches) release(element, state.group.rules[i].attribute, current.owner);
				});
				state.roots.delete(root);
			};
			ctx.effect(() => () => {
				observer?.disconnect();
				for (const state of states) for (const root of state.roots.keys()) clear(state, root);
			}, "skin: scoped relational style markers");
			const refresh = (state, root) => {
				let current = state.roots.get(root);
				if (!current) {
					current = {
						owner: Symbol(),
						matches: state.group.rules.map(() => /* @__PURE__ */ new Set())
					};
					state.roots.set(root, current);
				}
				state.group.rules.forEach((rule, i) => {
					const next = new Set(root.querySelectorAll(rule.selector));
					if (root.matches(rule.selector)) next.add(root);
					const previous = current.matches[i];
					for (const element of previous) if (!next.has(element)) {
						release(element, rule.attribute, current.owner);
						previous.delete(element);
					}
					for (const element of next) if (!previous.has(element)) {
						previous.add(element);
						acquire(element, rule.attribute, current.owner);
					}
				});
			};
			for (const state of states) for (const root of document.querySelectorAll(state.group.scope)) refresh(state, root);
			observer = new MutationObserver((records) => {
				for (const state of states) {
					const dirty = /* @__PURE__ */ new Set();
					const discover = (node) => {
						if (node.matches(state.group.scope)) dirty.add(node);
						for (const root of node.querySelectorAll(state.group.scope)) dirty.add(root);
					};
					for (const record of records) {
						if (!(record.target instanceof Element)) continue;
						if (record.type === "childList" && ![...record.addedNodes, ...record.removedNodes].some((node) => node instanceof Element)) continue;
						const root = record.target.closest(state.group.scope);
						if (root) dirty.add(root);
						if (record.type === "childList") {
							for (const node of record.addedNodes) if (node instanceof Element) discover(node);
						}
					}
					for (const root of state.roots.keys()) if (!root.isConnected || !root.matches(state.group.scope)) clear(state, root);
					for (const root of dirty) if (root.isConnected) refresh(state, root);
				}
			});
			observer.observe(document.body, {
				subtree: true,
				childList: true,
				attributes: true,
				attributeFilter: [
					"class",
					"role",
					"aria-expanded",
					"aria-haspopup",
					"data-slot",
					"data-phase",
					"data-composer-card",
					"data-dsh-part",
					"data-plugin-entry",
					"data-composer-overlay",
					"data-goal-bar",
					"data-queue-dock",
					"data-testid"
				]
			});
		}
		//#endregion
		//#region src/client/relational-markers.ts
		function installMaidRelationalMarkers(ctx) {
			installRelationalMarkers(ctx, [
				{
					scope: "[class*='sidebarCol']",
					rules: [
						{
							selector: "[role='treeitem']:has(> [class*='folderActive'])",
							attribute: "data-maid-workspace-active"
						},
						{
							selector: "div:has(> [class*='logoRow'])",
							attribute: "data-maid-sidebar-root"
						},
						{
							selector: "[class*='sectionHeader']:has([class*='searchSlotExpanded'])",
							attribute: "data-maid-search-expanded-header"
						},
						{
							selector: "[class*='search'][class*='searchExpanded']:has(> input[class*='searchInput'])",
							attribute: "data-maid-search-input-box"
						},
						{
							selector: "[class*='search']:has(> [class*='searchButton'])",
							attribute: "data-maid-search-button-box"
						}
					]
				},
				{
					scope: "[data-phase='hero']",
					rules: [{
						selector: "div:has(> span > [data-slot='conversation.hero.brand.mark'])",
						attribute: "data-maid-hero-headline"
					}]
				},
				{
					scope: "[data-composer-card]",
					rules: [
						{
							selector: "[data-composer-card]:has(> [data-composer-overlay])",
							attribute: "data-maid-composer-has-overlay"
						},
						{
							selector: "button:has([class*='triggerIcon'])",
							attribute: "data-maid-mode-trigger"
						},
						{
							selector: "button:has(> svg circle[class$='_track'])",
							attribute: "data-maid-context-track"
						},
						{
							selector: "button:has(> svg circle[class$='_fill'])",
							attribute: "data-maid-context-fill"
						},
						{
							selector: "span:has(> button[class$='_trigger'][aria-haspopup='dialog'] > svg circle[class$='_track'])",
							attribute: "data-maid-context-meter"
						}
					]
				},
				{
					scope: "[data-composer-seat]",
					rules: [{
						selector: "[data-composer-seat]:has([data-goal-bar], [data-queue-dock], [data-testid='todo-panel'])",
						attribute: "data-maid-seat-has-dock"
					}]
				},
				{
					scope: "[data-slot='sidebar.settings']",
					rules: [{
						selector: "button:has(> [data-slot='settings.trigger'])",
						attribute: "data-maid-settings-trigger"
					}, {
						selector: ":scope > :has(> [data-slot='settings.launcher'])",
						attribute: "data-maid-settings-launcher-row"
					}]
				}
			]);
		}
		//#endregion
		//#region src/client/character-fit.ts
		/**
		* Both maids are sized against the conversation column's HEIGHT — 96% and 92%
		* of the stage, retreating to 64%/62% in an active conversation — so standing
		* side by side they need 0.556 + 0.526 of that height in WIDTH, the maids'
		* intrinsic ratios. That is about 1.08 x the column's height: true on a
		* full-width desktop column, and false as soon as something narrows the column
		* without shortening it. An open right sidebar does exactly that (the native
		* one, or the tabs a plugin registers into it), the pair ends up wider than the
		* column, and the two figures overlap in the middle.
		*
		* Every narrow-layout rule the skin already has reads the VIEWPORT
		* (`window.innerWidth`, `@media (max-width: 700px / 1080px)`), and a narrower
		* column leaves the viewport untouched, so none of them can fire here. This
		* module measures the two boxes instead, which is exact for whatever produced
		* them: the active-conversation retreat, the phone layout, the model-exit feature, or a
		* later revision of the character rules.
		*
		* The available span shares the figures' CSS insets. ResizeObserver gives us
		* the span and figure widths from completed layout, so a frame callback can
		* decide whether they fit without forcing layout. Translation leaves those
		* widths intact when a figure slides offscreen.
		*/
		const SPAN_SELECTOR = "[data-skin-chrome='character-span']";
		const LEFT_SELECTOR = "[data-maid-character='left']";
		const RIGHT_SELECTOR = "[data-maid-character='right']";
		/** Body marker the stylesheet's `character-fit` rules are scoped on. */
		const CROWDED_ATTRIBUTE = "data-maid-figures-crowded";
		/** Leave this much room between the two boxes before one maid slides away. */
		const CROWDED_GAP_PX = 32;
		/** Take it back only once the pair has this much room again, so a dragged column cannot flicker. */
		const RESTORE_GAP_PX = 96;
		/**
		* Mark the body while the two maids no longer fit side by side in the
		* conversation column, and clear it once they do.
		* @param stage - skin-owned character stage holding both maids.
		* @returns disposer retracting the marker and every observer installed here.
		*/
		function installMaidCharacterFit(stage) {
			const body = stage.ownerDocument.body;
			const view = stage.ownerDocument.defaultView;
			const span = stage.querySelector(SPAN_SELECTOR);
			const left = stage.querySelector(LEFT_SELECTOR);
			const right = stage.querySelector(RIGHT_SELECTOR);
			if (body === null || view === null || span === null || left === null || right === null) return () => {};
			let crowded = false;
			let frame = null;
			let observer;
			const widths = /* @__PURE__ */ new Map();
			const decide = (next) => {
				if (next === crowded) return;
				crowded = next;
				if (next) body.setAttribute(CROWDED_ATTRIBUTE, "");
				else body.removeAttribute(CROWDED_ATTRIBUTE);
			};
			const measure = () => {
				frame = null;
				if (!stage.isConnected) return;
				const available = widths.get(span);
				const leftWidth = widths.get(left);
				const rightWidth = widths.get(right);
				if (available === void 0 || available === 0 || leftWidth === void 0 || rightWidth === void 0) return;
				const gap = available - leftWidth - rightWidth;
				decide(crowded ? gap < RESTORE_GAP_PX : gap < CROWDED_GAP_PX);
			};
			/** One measurement per frame, however many boxes changed in it. */
			const schedule = () => {
				if (frame === null) frame = view.requestAnimationFrame(measure);
			};
			const dispose = () => {
				if (frame !== null) view.cancelAnimationFrame(frame);
				frame = null;
				observer?.disconnect();
				decide(false);
			};
			try {
				if (typeof view.ResizeObserver === "function") {
					observer = new view.ResizeObserver((entries) => {
						for (const entry of entries) widths.set(entry.target, entry.contentRect.width);
						schedule();
					});
					observer.observe(span);
					observer.observe(left);
					observer.observe(right);
				} else frame = view.requestAnimationFrame(() => {
					if (!stage.isConnected || stage.offsetWidth === 0) {
						frame = null;
						return;
					}
					widths.set(span, span.offsetWidth);
					widths.set(left, left.offsetWidth);
					widths.set(right, right.offsetWidth);
					measure();
				});
			} catch (error) {
				dispose();
				throw error;
			}
			return dispose;
		}
		//#endregion
		//#region src/client/platform-caption.ts
		/**
		* Match the account feature's full-window portal without depending on localized labels.
		* The host mounts it in a display: contents `[data-document-portal]` layer that
		* joins <body> already filled, so a body child-list observer sees it come and go.
		*/
		function platformOverlay(body) {
			return Array.from(body.children).flatMap((layer) => layer.hasAttribute("data-document-portal") ? Array.from(layer.children) : []).find((element) => element instanceof HTMLElement && element.matches("[role='dialog'][aria-modal='true']") && Array.from(element.classList).some((name) => name.endsWith("_overlay")) && element.querySelector(":scope > header[data-window-drag]") !== null && Array.from(element.children).some((child) => Array.from(child.classList).some((name) => name.endsWith("_viewport"))));
		}
		/** Keep native Windows controls on the palette of the account page covering the main frame. */
		function installMaidPlatformCaption(ctx, body) {
			if (!document.documentElement.hasAttribute("data-windows-titlebar")) return;
			let sheet;
			let observer;
			const resample = () => {
				document.head.dispatchEvent(new Event("load"));
			};
			const clear = () => {
				if (sheet === void 0) return;
				sheet.remove();
				sheet = void 0;
				resample();
			};
			ctx.effect(() => () => {
				observer?.disconnect();
				clear();
			}, "ui-skin-maid-atelier: account page caption palette");
			const sync = () => {
				const overlay = platformOverlay(body);
				if (overlay === void 0) {
					clear();
					return;
				}
				const palette = getComputedStyle(overlay);
				const css = `
html[data-windows-titlebar] body[data-dsh-maid-atelier]
  > span[style*='--dsw-specific-sidebar-fill'][style*='--dsw-alias-label-primary'] {
  --dsw-specific-sidebar-fill: ${palette.backgroundColor} !important;
  --dsw-alias-label-primary: ${palette.getPropertyValue("--dsw-alias-label-primary")} !important;
}
html[data-windows-titlebar] body[data-dsh-maid-atelier] > [data-windows-menu] {
  --dsw-alias-label-primary: ${palette.getPropertyValue("--dsw-alias-label-primary")} !important;
  --dsw-alias-label-secondary: ${palette.getPropertyValue("--dsw-alias-label-secondary")} !important;
  --dsw-alias-interactive-bg-hover: ${palette.getPropertyValue("--dsw-alias-interactive-bg-hover")} !important;
}`;
				if (sheet === void 0) {
					sheet = document.createElement("style");
					sheet.dataset.skinOwner = "maid-atelier";
					sheet.textContent = css;
					document.head.append(sheet);
				} else if (sheet.textContent !== css) sheet.textContent = css;
				else return;
				resample();
			};
			observer = new MutationObserver(sync);
			observer.observe(body, {
				childList: true,
				attributes: true,
				attributeFilter: ["data-ds-dark-theme"]
			});
			sync();
		}
		//#endregion
		//#region ../shared/style-compiler.ts
		const DEFAULT_SKIN_OWNER = "maid-atelier";
		const PRESET_PLUGIN_ICONS_MARKER = "[data-skin-manager-preset-icons]";
		const MAX_RIGHTMOST_EXPANSION = 4;
		const MAX_EXPANSION_PREFIX_LENGTH = 80;
		const HIGH_FANOUT_THRESHOLD = 12;
		const DEFAULT_SPECIFICITY_PAD = "[data-maid-specificity-pad]";
		const TERMINAL_SELECTOR$1 = ".xterm";
		const GROUP_ATRULES = /* @__PURE__ */ new Set([
			"media",
			"supports",
			"layer",
			"container",
			"document",
			"scope",
			"starting-style"
		]);
		/** Pure JS CSS.escape fallback matching the CSSOM serialization spec. */
		function escapeCssIdent(value) {
			if (typeof globalThis.CSS?.escape === "function") return globalThis.CSS.escape(value);
			const length = value.length;
			let result = "";
			for (let index = 0; index < length; index++) {
				const codeUnit = value.charCodeAt(index);
				if (codeUnit === 0) {
					result += "�";
					continue;
				}
				if (codeUnit >= 1 && codeUnit <= 31 || codeUnit === 127 || index === 0 && codeUnit >= 48 && codeUnit <= 57 || index === 1 && codeUnit >= 48 && codeUnit <= 57 && value.charCodeAt(0) === 45) {
					result += `\\${codeUnit.toString(16)} `;
					continue;
				}
				if (index === 0 && length === 1 && codeUnit === 45) {
					result += `\\${value.charAt(index)}`;
					continue;
				}
				if (codeUnit >= 128 || codeUnit === 45 || codeUnit === 95 || codeUnit >= 48 && codeUnit <= 57 || codeUnit >= 65 && codeUnit <= 90 || codeUnit >= 97 && codeUnit <= 122) {
					result += value.charAt(index);
					continue;
				}
				result += `\\${value.charAt(index)}`;
			}
			return result;
		}
		function unescapeCssIdent(raw) {
			let out = "";
			for (let i = 0; i < raw.length; i++) {
				const ch = raw[i];
				if (ch !== "\\") {
					out += ch;
					continue;
				}
				i++;
				if (i >= raw.length) {
					out += "�";
					break;
				}
				const next = raw[i];
				if (/[0-9a-fA-F]/.test(next)) {
					let hex = next;
					let count = 1;
					while (count < 6 && i + 1 < raw.length && /[0-9a-fA-F]/.test(raw[i + 1])) {
						i++;
						hex += raw[i];
						count++;
					}
					if (i + 1 < raw.length && /[\s]/.test(raw[i + 1])) {
						if (raw[i + 1] === "\r" && raw[i + 2] === "\n") i += 2;
						else i++;
					}
					const codePoint = Number.parseInt(hex, 16);
					out += codePoint === 0 || codePoint > 1114111 || codePoint >= 55296 && codePoint <= 57343 ? "�" : String.fromCodePoint(codePoint);
				} else out += next;
			}
			return out;
		}
		function isIdentChar(code) {
			return code >= 128 || code === 45 || code === 95 || code === 92 || code >= 48 && code <= 57 || code >= 65 && code <= 90 || code >= 97 && code <= 122;
		}
		/**
		* Extract all class names from a CSS selector string, decoding CSS escapes
		* (e.g. `.\33 xK9a_sidebarCol` -> `3xK9a_sidebarCol`) and ignoring dots inside
		* quoted strings or `[...]` attribute selectors.
		*/
		function extractClassesFromSelector(selector, out) {
			const len = selector.length;
			let i = 0;
			while (i < len) {
				const ch = selector[i];
				if (ch === "\"" || ch === "'") {
					const quote = ch;
					i++;
					while (i < len) {
						if (selector[i] === "\\") {
							i += 2;
							continue;
						}
						if (selector[i] === quote) {
							i++;
							break;
						}
						i++;
					}
					continue;
				}
				if (ch === "[") {
					i++;
					while (i < len) {
						const ac = selector[i];
						if (ac === "\\") {
							i += 2;
							continue;
						}
						if (ac === "\"" || ac === "'") {
							const q = ac;
							i++;
							while (i < len) {
								if (selector[i] === "\\") {
									i += 2;
									continue;
								}
								if (selector[i] === q) {
									i++;
									break;
								}
								i++;
							}
							continue;
						}
						if (ac === "]") {
							i++;
							break;
						}
						i++;
					}
					continue;
				}
				if (ch === "\\") {
					i += 2;
					continue;
				}
				if (ch === ".") {
					i++;
					let raw = "";
					while (i < len) {
						const c = selector[i];
						if (c === "\\") {
							raw += c;
							if (i + 1 < len) {
								raw += selector[i + 1];
								i += 2;
								if (/[0-9a-fA-F]/.test(raw[raw.length - 1])) {
									let count = 1;
									while (count < 6 && i < len && /[0-9a-fA-F]/.test(selector[i])) {
										raw += selector[i];
										i++;
										count++;
									}
									if (i < len && /\s/.test(selector[i])) {
										if (selector[i] === "\r" && selector[i + 1] === "\n") {
											raw += "\r\n";
											i += 2;
										} else {
											raw += selector[i];
											i++;
										}
									}
								}
							} else i++;
							continue;
						}
						if (!isIdentChar(selector.charCodeAt(i))) break;
						raw += c;
						i++;
					}
					if (raw.length > 0) out.add(unescapeCssIdent(raw));
					continue;
				}
				i++;
			}
		}
		function collectClassesFromRuleList(rules, out) {
			for (let i = 0; i < rules.length; i++) {
				const rule = rules[i];
				if (rule.type === 1) {
					const sel = rule.selectorText;
					if (sel) extractClassesFromSelector(sel, out);
					const nested = rule.cssRules;
					if (nested && nested.length > 0) collectClassesFromRuleList(nested, out);
					continue;
				}
				const nested = rule.cssRules;
				if (nested && nested.length > 0) collectClassesFromRuleList(nested, out);
			}
		}
		function collectStyleSheetClasses(doc, cache, isIgnored) {
			const classes = /* @__PURE__ */ new Set();
			let hasCrossOriginError = false;
			const sheets = doc.styleSheets;
			for (let i = 0; i < sheets.length; i++) {
				const sheet = sheets[i];
				if (sheet.disabled || isIgnored(sheet)) continue;
				let rules;
				try {
					rules = sheet.cssRules;
				} catch {
					hasCrossOriginError = true;
					continue;
				}
				const cached = cache.get(sheet);
				if (cached && cached.ruleCount === rules.length) {
					for (const cls of cached.classes) classes.add(cls);
					continue;
				}
				const sheetClasses = /* @__PURE__ */ new Set();
				collectClassesFromRuleList(rules, sheetClasses);
				cache.set(sheet, {
					ruleCount: rules.length,
					classes: sheetClasses
				});
				for (const cls of sheetClasses) classes.add(cls);
			}
			return {
				classes,
				hasCrossOriginError
			};
		}
		function collectDomClasses(doc, out, skinOwner = DEFAULT_SKIN_OWNER) {
			const nodes = doc.querySelectorAll("[class]");
			for (let i = 0; i < nodes.length; i++) {
				const el = nodes[i];
				if (el.getAttribute("data-skin-owner") === skinOwner || el.hasAttribute("data-skin-chrome")) continue;
				const list = el.classList;
				if (list && list.length > 0) for (let j = 0; j < list.length; j++) {
					const token = list[j];
					if (token) out.add(token);
				}
			}
		}
		const CLASS_ATTR_RE = /^class\s*(\*=|\$=|\^=|~=|=)\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|((?:\\.|[^\s\]"'=])+))(?:\s+([iIsS]))?\s*$/;
		function parseClassAttrMatcher(bracketText) {
			if (bracketText.length < 7 || bracketText[0] !== "[" || bracketText[bracketText.length - 1] !== "]") return null;
			const inner = bracketText.slice(1, -1).trim();
			const match = CLASS_ATTR_RE.exec(inner);
			if (!match) return null;
			const op = match[1];
			const value = unescapeCssIdent(match[2] ?? match[3] ?? match[4] ?? "");
			if (value.length === 0) return null;
			const flag = match[5];
			return {
				raw: bracketText,
				op,
				value,
				caseInsensitive: flag === "i" || flag === "I"
			};
		}
		function matchClass(cls, matcher) {
			const candidate = matcher.caseInsensitive ? cls.toLowerCase() : cls;
			const rawVal = matcher.caseInsensitive ? matcher.value.toLowerCase() : matcher.value;
			switch (matcher.op) {
				case "*=":
					if (rawVal.endsWith(" ") && !rawVal.startsWith(" ")) return candidate.endsWith(rawVal.trimEnd());
					if (rawVal.startsWith(" ") && !rawVal.endsWith(" ")) return candidate.startsWith(rawVal.trimStart());
					if (rawVal.startsWith(" ") && rawVal.endsWith(" ")) return candidate === rawVal.trim();
					if (rawVal.startsWith("_")) return candidate.endsWith(rawVal);
					return candidate === rawVal || candidate.endsWith(`_${rawVal}`) || candidate.includes(`_${rawVal}__`) || candidate.startsWith(`${rawVal}__`);
				case "$=": return candidate.endsWith(rawVal);
				case "^=": return candidate.startsWith(rawVal);
				case "~=":
				case "=": return candidate === rawVal;
			}
		}
		function findMatchingClasses(matcher, classes, activeDomClasses, watchOut) {
			const hits = [];
			for (const cls of classes) if (matchClass(cls, matcher)) hits.push(cls);
			if (activeDomClasses && activeDomClasses.size > 0 && hits.length > HIGH_FANOUT_THRESHOLD) {
				const narrowed = [];
				for (const cls of hits) if (activeDomClasses.has(cls)) narrowed.push(cls);
				else if (watchOut) watchOut.add(cls);
				narrowed.sort();
				return narrowed;
			}
			hits.sort();
			return hits;
		}
		function matcherKey(m) {
			return `${m.op}\0${m.caseInsensitive ? "i" : "s"}\0${m.value}`;
		}
		function hasClassAttrSelector(selector) {
			return /\[class\s*(?:\*=|\$=|\^=|~=|=)/.test(selector);
		}
		function skipString(text, start) {
			const quote = text[start];
			let i = start + 1;
			const len = text.length;
			while (i < len) {
				const ch = text[i];
				if (ch === "\\") {
					i += 2;
					continue;
				}
				if (ch === quote) return i + 1;
				i++;
			}
			return len;
		}
		function skipComment(text, start) {
			const end = text.indexOf("*/", start + 2);
			return end === -1 ? text.length : end + 2;
		}
		function findBracketEnd(text, start) {
			let i = start + 1;
			const len = text.length;
			while (i < len) {
				const ch = text[i];
				if (ch === "\\") {
					i += 2;
					continue;
				}
				if (ch === "\"" || ch === "'") {
					i = skipString(text, i);
					continue;
				}
				if (ch === "]") return i + 1;
				i++;
			}
			return len;
		}
		function findParenEnd(text, start) {
			let depth = 1;
			let i = start + 1;
			const len = text.length;
			while (i < len && depth > 0) {
				const ch = text[i];
				if (ch === "\\") {
					i += 2;
					continue;
				}
				if (ch === "\"" || ch === "'") {
					i = skipString(text, i);
					continue;
				}
				if (ch === "/" && text[i + 1] === "*") {
					i = skipComment(text, i);
					continue;
				}
				if (ch === "[") {
					i = findBracketEnd(text, i);
					continue;
				}
				if (ch === "(") depth++;
				else if (ch === ")") depth--;
				i++;
			}
			return i;
		}
		function splitTopLevelCommas(text) {
			const parts = [];
			let start = 0;
			let parenDepth = 0;
			let i = 0;
			const len = text.length;
			while (i < len) {
				const ch = text[i];
				if (ch === "\\") {
					i += 2;
					continue;
				}
				if (ch === "\"" || ch === "'") {
					i = skipString(text, i);
					continue;
				}
				if (ch === "/" && text[i + 1] === "*") {
					i = skipComment(text, i);
					continue;
				}
				if (ch === "[") {
					i = findBracketEnd(text, i);
					continue;
				}
				if (ch === "(") {
					parenDepth++;
					i++;
					continue;
				}
				if (ch === ")") {
					if (parenDepth > 0) parenDepth--;
					i++;
					continue;
				}
				if (ch === "," && parenDepth === 0) {
					const part = text.slice(start, i).trim();
					if (part) parts.push(part);
					start = i + 1;
				}
				i++;
			}
			const tail = text.slice(start).trim();
			if (tail) parts.push(tail);
			return parts;
		}
		function findRightmostCompoundStart(selector) {
			let lastCombinatorEnd = 0;
			let parenDepth = 0;
			let i = 0;
			const len = selector.length;
			while (i < len) {
				const ch = selector[i];
				if (ch === "\\") {
					i += 2;
					continue;
				}
				if (ch === "\"" || ch === "'") {
					i = skipString(textOrSel(selector), i);
					continue;
				}
				if (ch === "/" && selector[i + 1] === "*") {
					i = skipComment(selector, i);
					continue;
				}
				if (ch === "[") {
					i = findBracketEnd(selector, i);
					continue;
				}
				if (ch === "(") {
					parenDepth++;
					i++;
					continue;
				}
				if (ch === ")") {
					if (parenDepth > 0) parenDepth--;
					i++;
					continue;
				}
				if (parenDepth === 0 && (ch === " " || ch === "	" || ch === "\n" || ch === "\r" || ch === ">" || ch === "+" || ch === "~")) {
					i++;
					while (i < len) {
						const c = selector[i];
						if (c === " " || c === "	" || c === "\n" || c === "\r" || c === ">" || c === "+" || c === "~") i++;
						else break;
					}
					if (i < len) lastCombinatorEnd = i;
					continue;
				}
				i++;
			}
			return lastCombinatorEnd;
		}
		function textOrSel(s) {
			return s;
		}
		function formatClassList(hits) {
			if (hits.length === 1) return `.${escapeCssIdent(hits[0])}`;
			return `:is(${hits.map((c) => `.${escapeCssIdent(c)}`).join(",")})`;
		}
		function collectMatchersFromSelector(selector, out, seen) {
			let i = 0;
			const len = selector.length;
			while (i < len) {
				const ch = selector[i];
				if (ch === "\\") {
					i += 2;
					continue;
				}
				if (ch === "\"" || ch === "'") {
					i = skipString(selector, i);
					continue;
				}
				if (ch === "/" && selector[i + 1] === "*") {
					i = skipComment(selector, i);
					continue;
				}
				if (ch === "[") {
					const end = findBracketEnd(selector, i);
					const matcher = parseClassAttrMatcher(selector.slice(i, end));
					if (matcher) {
						const key = matcherKey(matcher);
						if (!seen.has(key)) {
							seen.add(key);
							out.push(matcher);
						}
					}
					i = end;
					continue;
				}
				if (ch === "(") {
					const end = findParenEnd(selector, i);
					collectMatchersFromSelector(selector.slice(i + 1, end - 1), out, seen);
					i = end;
					continue;
				}
				i++;
			}
		}
		/**
		* Compile one selector branch against `classes`.
		* Returns an array of compiled selectors (empty if the branch cannot match).
		*/
		function compileSelectorBranch(selector, classes, matchCache, inNot, isTopLevel, activeDomClasses, watchOut, specificityPad = DEFAULT_SPECIFICITY_PAD) {
			const getHits = (matcher) => {
				const key = matcherKey(matcher);
				let hits = matchCache.get(key);
				if (!hits) {
					hits = findMatchingClasses(matcher, classes, activeDomClasses, watchOut);
					matchCache.set(key, hits);
				}
				return hits;
			};
			const rightmostStart = isTopLevel && !inNot ? findRightmostCompoundStart(selector) : selector.length;
			const rightmostCandidates = [];
			let result = "";
			let dropped = false;
			let i = 0;
			const len = selector.length;
			while (i < len) {
				const ch = selector[i];
				if (ch === "\\") {
					result += selector.slice(i, i + 2);
					i += 2;
					continue;
				}
				if (ch === "\"" || ch === "'") {
					const end = skipString(selector, i);
					result += selector.slice(i, end);
					i = end;
					continue;
				}
				if (ch === "/" && selector[i + 1] === "*") {
					i = skipComment(selector, i);
					continue;
				}
				if (ch === "[") {
					const end = findBracketEnd(selector, i);
					const bracket = selector.slice(i, end);
					const matcher = parseClassAttrMatcher(bracket);
					if (!matcher) {
						result += bracket;
						i = end;
						continue;
					}
					const hits = getHits(matcher);
					if (hits.length === 0) {
						if (inNot) {
							result += specificityPad;
							i = end;
							continue;
						}
						dropped = true;
						break;
					}
					if (inNot) {
						if (selector.trim() === bracket) return hits.map((c) => `.${escapeCssIdent(c)}`);
						result += formatClassList(hits);
						i = end;
						continue;
					}
					if (hits.length === 1) {
						result += `.${escapeCssIdent(hits[0])}`;
						i = end;
						continue;
					}
					if (isTopLevel && i >= rightmostStart && hits.length <= MAX_RIGHTMOST_EXPANSION && result.length <= MAX_EXPANSION_PREFIX_LENGTH) {
						rightmostCandidates.push({
							start: result.length,
							end: result.length + 0,
							hits
						});
						const token = `\0RM_${rightmostCandidates.length - 1}\0`;
						result += token;
						rightmostCandidates[rightmostCandidates.length - 1].end = result.length;
						i = end;
						continue;
					}
					result += formatClassList(hits);
					i = end;
					continue;
				}
				if (ch === ":") {
					const pseudoMatch = /^:([a-zA-Z-]+)\(/.exec(selector.slice(i));
					if (pseudoMatch) {
						const name = pseudoMatch[1].toLowerCase();
						const parenStart = i + pseudoMatch[0].length - 1;
						const parenEnd = findParenEnd(selector, parenStart);
						const inner = selector.slice(parenStart + 1, parenEnd - 1);
						if (name === "is" || name === "where" || name === "not" || name === "has") {
							if (!hasClassAttrSelector(inner)) {
								result += selector.slice(i, parenEnd);
								i = parenEnd;
								continue;
							}
							const branches = splitTopLevelCommas(inner);
							const compiledBranches = [];
							const seenBranch = /* @__PURE__ */ new Set();
							const childInNot = name === "not" ? true : inNot;
							for (const branch of branches) {
								const expanded = compileSelectorBranch(branch, classes, matchCache, childInNot, false, activeDomClasses, watchOut, specificityPad);
								for (const item of expanded) if (!seenBranch.has(item)) {
									seenBranch.add(item);
									compiledBranches.push(item);
								}
							}
							if (compiledBranches.length === 0) {
								if (name === "not") {
									i = parenEnd;
									continue;
								}
								if (inNot) {
									result += specificityPad;
									i = parenEnd;
									continue;
								}
								dropped = true;
								break;
							}
							result += `:${pseudoMatch[1]}(${compiledBranches.join(",")})`;
							i = parenEnd;
							continue;
						}
						result += selector.slice(i, parenEnd);
						i = parenEnd;
						continue;
					}
				}
				result += ch;
				i++;
			}
			if (dropped) return [];
			if (rightmostCandidates.length === 0) return [result];
			let bestIdx = 0;
			for (let idx = 1; idx < rightmostCandidates.length; idx++) if (rightmostCandidates[idx].hits.length < rightmostCandidates[bestIdx].hits.length) bestIdx = idx;
			const expandedList = [];
			const best = rightmostCandidates[bestIdx];
			for (const hit of best.hits) {
				let built = result;
				for (let idx = 0; idx < rightmostCandidates.length; idx++) {
					const cand = rightmostCandidates[idx];
					const token = `\0RM_${idx}\0`;
					const replacement = idx === bestIdx ? `.${escapeCssIdent(hit)}` : formatClassList(cand.hits);
					built = built.replace(token, replacement);
				}
				expandedList.push(built);
			}
			return expandedList;
		}
		function parseBlock(cssText, start, end) {
			const nodes = [];
			let i = start;
			while (i < end) {
				while (i < end) {
					const ch = cssText[i];
					if (ch === " " || ch === "	" || ch === "\n" || ch === "\r" || ch === "\f") {
						i++;
						continue;
					}
					if (ch === "/" && cssText[i + 1] === "*") {
						i = skipComment(cssText, i);
						continue;
					}
					break;
				}
				if (i >= end) break;
				const headerStart = i;
				while (i < end) {
					const ch = cssText[i];
					if (ch === "\\") {
						i += 2;
						continue;
					}
					if (ch === "\"" || ch === "'") {
						i = skipString(cssText, i);
						continue;
					}
					if (ch === "/" && cssText[i + 1] === "*") {
						i = skipComment(cssText, i);
						continue;
					}
					if (ch === "[") {
						i = findBracketEnd(cssText, i);
						continue;
					}
					if (ch === "(") {
						i = findParenEnd(cssText, i);
						continue;
					}
					if (ch === ";" || ch === "{") break;
					i++;
				}
				if (i >= end) {
					const rest = cssText.slice(headerStart, end).trim();
					if (rest) nodes.push({
						kind: "raw",
						raw: rest,
						isDynamic: false
					});
					break;
				}
				const prelude = cssText.slice(headerStart, i).trim();
				if (cssText[i] === ";") {
					nodes.push({
						kind: "raw",
						raw: `${prelude};`,
						isDynamic: false
					});
					i++;
					continue;
				}
				const blockStart = i + 1;
				let depth = 1;
				i = blockStart;
				while (i < end && depth > 0) {
					const ch = cssText[i];
					if (ch === "\\") {
						i += 2;
						continue;
					}
					if (ch === "\"" || ch === "'") {
						i = skipString(cssText, i);
						continue;
					}
					if (ch === "/" && cssText[i + 1] === "*") {
						i = skipComment(cssText, i);
						continue;
					}
					if (ch === "{") depth++;
					else if (ch === "}") depth--;
					i++;
				}
				const blockEnd = i - 1;
				if (prelude.startsWith("@")) {
					const atMatch = /^@([a-zA-Z-]+)/.exec(prelude);
					const atName = atMatch ? atMatch[1].toLowerCase() : "";
					if (GROUP_ATRULES.has(atName)) {
						const children = parseBlock(cssText, blockStart, blockEnd);
						const matchers = [];
						const seen = /* @__PURE__ */ new Set();
						let isDynamic = false;
						for (const child of children) if (child.isDynamic) {
							isDynamic = true;
							for (const m of child.matchers) {
								const key = matcherKey(m);
								if (!seen.has(key)) {
									seen.add(key);
									matchers.push(m);
								}
							}
						}
						nodes.push({
							kind: "atrule",
							prelude,
							children,
							isDynamic,
							matchers,
							raw: cssText.slice(headerStart, i)
						});
					} else nodes.push({
						kind: "raw",
						raw: cssText.slice(headerStart, i),
						isDynamic: false
					});
					continue;
				}
				const body = cssText.slice(blockStart, blockEnd);
				const preludeHasDynamic = hasClassAttrSelector(prelude);
				const children = body.includes("{") && hasClassAttrSelector(body) ? parseBlock(cssText, blockStart, blockEnd) : void 0;
				const childHasDynamic = children ? children.some((child) => child.isDynamic) : false;
				const isDynamic = preludeHasDynamic || childHasDynamic;
				const selectors = preludeHasDynamic ? splitTopLevelCommas(prelude) : [prelude];
				const matchers = [];
				if (isDynamic) {
					const seen = /* @__PURE__ */ new Set();
					if (preludeHasDynamic) for (const sel of selectors) collectMatchersFromSelector(sel, matchers, seen);
					if (children) {
						for (const child of children) if (child.isDynamic) for (const m of child.matchers) {
							const key = matcherKey(m);
							if (!seen.has(key)) {
								seen.add(key);
								matchers.push(m);
							}
						}
					}
				}
				nodes.push({
					kind: "rule",
					selectors,
					body,
					children,
					isDynamic,
					matchers,
					raw: cssText.slice(headerStart, i)
				});
			}
			return nodes;
		}
		function createCompiledSheetTemplate(cssText) {
			const nodes = parseBlock(cssText, 0, cssText.length);
			const matchers = [];
			const seen = /* @__PURE__ */ new Set();
			let hasDynamic = false;
			for (const node of nodes) if (node.isDynamic) {
				hasDynamic = true;
				for (const m of node.matchers) {
					const key = matcherKey(m);
					if (!seen.has(key)) {
						seen.add(key);
						matchers.push(m);
					}
				}
			}
			return {
				nodes,
				matchers,
				hasDynamic
			};
		}
		function renderNodes(nodes, classes, matchCache, activeDomClasses, watchOut, specificityPad = DEFAULT_SPECIFICITY_PAD) {
			const chunks = [];
			for (let i = 0; i < nodes.length; i++) {
				const node = nodes[i];
				if (!node.isDynamic) {
					chunks.push(node.raw);
					continue;
				}
				if (node.kind === "atrule") {
					const inner = renderNodes(node.children, classes, matchCache, activeDomClasses, watchOut, specificityPad);
					if (inner.length > 0) chunks.push(`${node.prelude}{${inner}}`);
					continue;
				}
				if (node.kind === "rule") {
					const compiled = [];
					const seen = /* @__PURE__ */ new Set();
					for (const sel of node.selectors) {
						const expanded = hasClassAttrSelector(sel) ? compileSelectorBranch(sel, classes, matchCache, false, true, activeDomClasses, watchOut, specificityPad) : [sel];
						for (const item of expanded) if (!seen.has(item)) {
							seen.add(item);
							compiled.push(item);
						}
					}
					if (compiled.length > 0) {
						const innerBody = node.children ? renderNodes(node.children, classes, matchCache, activeDomClasses, watchOut, specificityPad) : node.body;
						chunks.push(`${compiled.join(",")}{${innerBody}}`);
					}
				}
			}
			return chunks.join("");
		}
		function compileStylesheetFromTemplate(template, classes, matchCache = /* @__PURE__ */ new Map(), activeDomClasses, watchOut, specificityPad = DEFAULT_SPECIFICITY_PAD) {
			if (!template.hasDynamic) return template.nodes.map((n) => n.raw).join("");
			return renderNodes(template.nodes, classes, matchCache, activeDomClasses, watchOut, specificityPad);
		}
		function compileStylesheetText(cssText, classes, activeDomClasses, specificityPad = DEFAULT_SPECIFICITY_PAD) {
			return compileStylesheetFromTemplate(createCompiledSheetTemplate(cssText), classes, /* @__PURE__ */ new Map(), activeDomClasses, void 0, specificityPad);
		}
		function buildPatternSignature(matchers, classes, matchCache, activeDomClasses, watchOut) {
			const parts = [];
			for (const matcher of matchers) {
				const key = matcherKey(matcher);
				let hits = matchCache.get(key);
				if (!hits) {
					hits = findMatchingClasses(matcher, classes, activeDomClasses, watchOut);
					matchCache.set(key, hits);
				}
				parts.push(`${key}=${hits.join("")}`);
			}
			return parts.join("");
		}
		/**
		* Install the runtime stylesheet compiler on `document.head`.
		* Compiles all skin-owned `<style data-plugin="...">` tags from attribute
		* substring selectors into exact `.HASH_local` class selectors, watches for
		* dynamically added host stylesheets and `<link rel="stylesheet">` loads, and
		* restores every stylesheet verbatim when disposed.
		*/
		function installSkinStyleCompiler(ctx, options) {
			const { pluginId, skinOwner = DEFAULT_SKIN_OWNER, specificityPad = DEFAULT_SPECIFICITY_PAD, onClassesUpdated } = options;
			const doc = document;
			const head = doc.head;
			const sheetCache = /* @__PURE__ */ new WeakMap();
			const managed = /* @__PURE__ */ new Map();
			const watchedLinks = /* @__PURE__ */ new WeakSet();
			const linkListeners = /* @__PURE__ */ new Map();
			const observedDomClasses = /* @__PURE__ */ new Set();
			const highFanoutWatchSet = /* @__PURE__ */ new Set();
			let mutating = false;
			let scheduled = false;
			let disposed = false;
			let lastCallbackSignature = null;
			let observer;
			let bodyObserver;
			const isSkinStyleNode = (node) => node instanceof HTMLStyleElement && (node.getAttribute("data-plugin") === pluginId || node.getAttribute("data-skin-owner") === skinOwner);
			const isIgnoredSheet = (sheet) => {
				const owner = sheet.ownerNode;
				if (!(owner instanceof Element)) return false;
				return owner.getAttribute("data-plugin") === pluginId || owner.getAttribute("data-skin-owner") === skinOwner;
			};
			const registerStyle = (style) => {
				if (managed.has(style)) return false;
				if (style.getAttribute("data-skin-owner") === skinOwner) return false;
				const original = (doc.defaultView?.__DSH_PERF_FLOW__)?.getStylesheetSource?.(style) ?? style.textContent ?? "";
				if (original.length === 0) return false;
				const isPluginIcons = (style.getAttribute("data-path") ?? "").endsWith("plugin-icons.generated.module.css");
				if (!isPluginIcons && !hasClassAttrSelector(original)) return false;
				style.setAttribute("data-dsh-selector-compiler", skinOwner);
				managed.set(style, {
					original,
					isPluginIcons,
					template: createCompiledSheetTemplate(original),
					lastCompiled: null,
					lastSignature: null
				});
				return true;
			};
			const watchLink = (link) => {
				if (watchedLinks.has(link)) return;
				if (!(link.getAttribute("rel") ?? "").toLowerCase().includes("stylesheet")) return;
				watchedLinks.add(link);
				const onLoad = () => scheduleCompile();
				linkListeners.set(link, onLoad);
				link.addEventListener("load", onLoad, { once: true });
			};
			const unwatchLink = (link) => {
				const onLoad = linkListeners.get(link);
				if (!onLoad) return;
				link.removeEventListener("load", onLoad);
				linkListeners.delete(link);
			};
			const checkElementClasses = (el) => {
				if (highFanoutWatchSet.size === 0) return false;
				if (el.getAttribute("data-skin-owner") === skinOwner || el.hasAttribute("data-skin-chrome")) return false;
				let found = false;
				const list = el.classList;
				if (list && list.length > 0) for (let i = 0; i < list.length; i++) {
					const token = list[i];
					if (highFanoutWatchSet.has(token)) {
						observedDomClasses.add(token);
						highFanoutWatchSet.delete(token);
						found = true;
					}
				}
				return found;
			};
			const runCompile = (includeDomFallback) => {
				if (disposed) return;
				const { classes, hasCrossOriginError } = collectStyleSheetClasses(doc, sheetCache, isIgnoredSheet);
				if (includeDomFallback || classes.size === 0) {
					collectDomClasses(doc, observedDomClasses, skinOwner);
					if (classes.size === 0) for (const cls of observedDomClasses) classes.add(cls);
				}
				const activeDom = observedDomClasses.size > 0 ? observedDomClasses : void 0;
				const nextWatch = /* @__PURE__ */ new Set();
				const presetIconsEnabled = head.querySelector(PRESET_PLUGIN_ICONS_MARKER) !== null;
				const matchCache = /* @__PURE__ */ new Map();
				mutating = true;
				try {
					for (const [style, entry] of managed) {
						if (!style.isConnected) {
							managed.delete(style);
							continue;
						}
						if (entry.isPluginIcons) {
							if (!presetIconsEnabled) {
								if (entry.lastCompiled !== "") {
									style.textContent = "";
									entry.lastCompiled = "";
									entry.lastSignature = "off";
								}
								continue;
							}
							if (hasCrossOriginError && classes.size === 0) {
								if (entry.lastCompiled !== entry.original) {
									style.textContent = entry.original;
									entry.lastCompiled = entry.original;
									entry.lastSignature = "cors-fallback";
								}
								continue;
							}
							const sig = `on|${buildPatternSignature(entry.template.matchers, classes, matchCache, activeDom, nextWatch)}`;
							if (sig === entry.lastSignature) continue;
							const compiled = compileStylesheetFromTemplate(entry.template, classes, matchCache, activeDom, nextWatch, specificityPad);
							style.textContent = compiled;
							entry.lastCompiled = compiled;
							entry.lastSignature = sig;
							continue;
						}
						if (hasCrossOriginError && classes.size === 0) {
							if (entry.lastCompiled !== entry.original) {
								style.textContent = entry.original;
								entry.lastCompiled = entry.original;
								entry.lastSignature = "cors-fallback";
							}
							continue;
						}
						const sig = buildPatternSignature(entry.template.matchers, classes, matchCache, activeDom, nextWatch);
						if (sig === entry.lastSignature) continue;
						const compiled = compileStylesheetFromTemplate(entry.template, classes, matchCache, activeDom, nextWatch, specificityPad);
						style.textContent = compiled;
						entry.lastCompiled = compiled;
						entry.lastSignature = sig;
					}
				} finally {
					mutating = false;
				}
				let watchGrew = false;
				for (const cls of nextWatch) if (!highFanoutWatchSet.has(cls)) watchGrew = true;
				highFanoutWatchSet.clear();
				for (const cls of nextWatch) if (!observedDomClasses.has(cls)) highFanoutWatchSet.add(cls);
				if (watchGrew && !includeDomFallback) {
					let mounted = false;
					for (const el of doc.querySelectorAll("[class]")) {
						if (checkElementClasses(el)) mounted = true;
						if (highFanoutWatchSet.size === 0) break;
					}
					if (mounted) {
						runCompile(false);
						return;
					}
				}
				if (onClassesUpdated) {
					const cbSig = `${classes.size}`;
					let fullSig = cbSig;
					if (classes.size > 0) {
						const keyParts = [];
						for (const [, entry] of managed) if (!entry.isPluginIcons && entry.lastSignature !== null) keyParts.push(entry.lastSignature);
						fullSig = `${cbSig}|${keyParts.join(";")}`;
					}
					if (fullSig !== lastCallbackSignature) {
						lastCallbackSignature = fullSig;
						onClassesUpdated(classes);
					}
				}
			};
			const scheduleCompile = () => {
				if (scheduled || disposed) return;
				scheduled = true;
				queueMicrotask(() => {
					scheduled = false;
					runCompile(false);
				});
			};
			ctx.effect(() => () => {
				disposed = true;
				observer?.disconnect();
				bodyObserver?.disconnect();
				observedDomClasses.clear();
				highFanoutWatchSet.clear();
				for (const [link, onLoad] of linkListeners) link.removeEventListener("load", onLoad);
				linkListeners.clear();
				mutating = true;
				try {
					for (const [style, entry] of managed) {
						style.removeAttribute("data-dsh-selector-compiler");
						if (style.isConnected && style.textContent !== entry.original) style.textContent = entry.original;
					}
				} finally {
					mutating = false;
					managed.clear();
				}
			}, `ui-skin-${skinOwner}: runtime stylesheet compiler`);
			for (const style of head.querySelectorAll(`style[data-plugin="${pluginId}"]`)) registerStyle(style);
			for (const link of head.querySelectorAll("link[rel~=\"stylesheet\"]")) watchLink(link);
			runCompile(true);
			observer = new MutationObserver((records) => {
				if (mutating || disposed) return;
				let needsCompile = false;
				for (const record of records) if (record.type === "childList") {
					for (const node of record.addedNodes) if (isSkinStyleNode(node)) {
						if (registerStyle(node)) needsCompile = true;
					} else if (node instanceof HTMLStyleElement) needsCompile = true;
					else if (node instanceof HTMLLinkElement) {
						watchLink(node);
						needsCompile = true;
					}
					for (const node of record.removedNodes) if (node instanceof HTMLLinkElement) {
						unwatchLink(node);
						needsCompile = true;
					} else if (node instanceof HTMLStyleElement) {
						const entry = managed.get(node);
						if (entry) {
							if (head.contains(node)) continue;
							node.removeAttribute("data-dsh-selector-compiler");
							if (node.textContent === entry.lastCompiled) node.textContent = entry.original;
							managed.delete(node);
						} else needsCompile = true;
					}
				} else if (record.type === "characterData") {
					const parent = record.target.parentNode;
					if (parent instanceof HTMLStyleElement && !managed.has(parent)) needsCompile = true;
				} else if (record.type === "attributes") needsCompile = true;
				if (needsCompile) scheduleCompile();
			});
			observer.observe(head, {
				childList: true,
				subtree: true,
				characterData: true,
				attributes: true,
				attributeFilter: [
					"data-skin-manager-preset-icons",
					"disabled",
					"media"
				]
			});
			if (doc.body) {
				bodyObserver = new MutationObserver((records) => {
					if (disposed || highFanoutWatchSet.size === 0) return;
					let discovered = false;
					for (const record of records) {
						const target = record.target instanceof Element ? record.target : null;
						if (target?.closest(TERMINAL_SELECTOR$1) !== null) continue;
						if (record.type === "attributes") {
							if (target !== null && checkElementClasses(target)) discovered = true;
							continue;
						}
						if (record.type === "childList") for (const node of record.addedNodes) {
							if (!(node instanceof Element)) continue;
							if (checkElementClasses(node)) discovered = true;
							if (highFanoutWatchSet.size === 0) break;
							const descendants = node.querySelectorAll("[class]");
							for (let i = 0; i < descendants.length; i++) {
								if (checkElementClasses(descendants[i])) discovered = true;
								if (highFanoutWatchSet.size === 0) break;
							}
						}
					}
					if (discovered) scheduleCompile();
				});
				bodyObserver.observe(doc.body, {
					childList: true,
					subtree: true,
					attributes: true,
					attributeFilter: ["class"]
				});
			}
		}
		const installMaidStyleCompiler = installSkinStyleCompiler;
		//#endregion
		//#region src/client/index.ts
		/**
		* Deep-sea maid atelier skin. The client entry keeps the character variants
		* background, collapsible sidebar artwork, and ornamental chrome as
		* independent layers. The sidebar keeps the product's native vector
		* wordmark; every skin-owned write is restored by the Cordis effect disposer.
		*/
		const PLUGIN_ID = "@smalltailqwq/dsh-client-ui-skin-maid-atelier";
		const SKIN_TITLE = "深海女仆工坊 · DeepSeek Harness";
		const SKIN_OWNER = "maid-atelier";
		const SKIN_SYSTEM_CHROME_COLOR = "#0b193f";
		const VIEWPORT_RESIZE_SETTLE_MS = 120;
		const SIDEBAR_COLUMN_SELECTOR = "[class*='sidebarCol']";
		const CONVERSATION_COLUMN_SELECTOR = "[class*='centerCol']";
		const SETTINGS_MASK_SELECTOR = ":scope > [class*='mask']";
		const SETTINGS_PORTAL_DIALOG_SELECTOR = "[role='dialog'][aria-modal='true'][data-shortcut-modal='settings']";
		const SETTINGS_SLOT_DIALOG_SELECTOR = "[data-slot='sidebar.settings'] [role='dialog'][aria-modal='true']";
		const SETTINGS_DIALOG_SELECTOR = `${SETTINGS_SLOT_DIALOG_SELECTOR}, ${SETTINGS_PORTAL_DIALOG_SELECTOR}`;
		const SETTINGS_OWNER_SELECTOR = `[data-slot='sidebar.settings'], ${SETTINGS_PORTAL_DIALOG_SELECTOR}`;
		const ACTIVE_CONVERSATION_SELECTOR = "[data-phase='active']";
		const WORKSPACE_SELECTOR = "header [data-conversation-tabs]";
		const CORDIS_PANEL_SELECTOR = "[data-cordis-panel]";
		const SETTINGS_OVERLAY_ATTRIBUTE = "data-maid-settings-overlay";
		const DOCUMENT_PORTAL_ATTRIBUTE = "data-document-portal";
		const TERMINAL_SELECTOR = ".xterm";
		const SIDEBAR_CARRIER_MARKS = {
			tooltip: "data-maid-tooltip-carrier",
			dialogRoot: "data-maid-dialog-root",
			dialog: "data-maid-dialog-carrier",
			cordis: "data-maid-cordis-carrier",
			badge: "data-maid-badge-carrier",
			workspaceActive: "data-maid-workspace-active-carrier"
		};
		const CHAT_COLUMN_FLAG = "data-maid-chat-column";
		const WORKSPACE_HEADER_FLAG = "data-maid-workspace-header";
		const SETTINGS_ANCESTOR_FLAG = "data-maid-settings-ancestor";
		const SCROLL_NO_FLOW_FLAG = "data-maid-scroll-no-flow";
		const SCROLL_HAS_OVERLAY_FLAG = "data-maid-scroll-has-overlay";
		const TURN_RAIL_FLAG = "data-maid-turn-rail";
		const BEFORE_HOVER_BRANCH_FLAG = "data-maid-before-hover-branch";
		const BEFORE_SELECTED_BRANCH_FLAG = "data-maid-before-selected-branch";
		const TITLEBAR_SELECTOR = "[class*='titlebar']";
		const SIDEBAR_CHROME_SELECTOR = "[data-skin-chrome='sidebar-mascot'], [data-skin-chrome='sidebar-corners'], [role='tooltip']";
		const SIDEBAR_DIALOG_SELECTOR = "dialog, [role='dialog'], [role='alertdialog']";
		function markCarrier(element, attribute, on) {
			if (element.hasAttribute(attribute) !== on) element.toggleAttribute(attribute, on);
		}
		/** Tag the sidebar root's children (and their children, for dialogs) that hold a tooltip, dialog or cordis panel. */
		function syncSidebarCarriers() {
			const sidebar = document.querySelector(SIDEBAR_COLUMN_SELECTOR);
			if (sidebar !== null) for (const child of sidebar.querySelectorAll(":scope > div > *")) {
				markCarrier(child, SIDEBAR_CARRIER_MARKS.tooltip, child.querySelector("[role='tooltip']") !== null);
				markCarrier(child, SIDEBAR_CARRIER_MARKS.dialogRoot, child.querySelector(SIDEBAR_DIALOG_SELECTOR) !== null);
				markCarrier(child, SIDEBAR_CARRIER_MARKS.cordis, child.querySelector(CORDIS_PANEL_SELECTOR) !== null);
				markCarrier(child, SIDEBAR_CARRIER_MARKS.workspaceActive, child.querySelector("[data-maid-workspace-active]") !== null);
				if (child.matches(SIDEBAR_CHROME_SELECTOR)) continue;
				for (const inner of child.children) markCarrier(inner, SIDEBAR_CARRIER_MARKS.dialog, inner.querySelector(SIDEBAR_DIALOG_SELECTOR) !== null);
			}
			for (const child of document.querySelectorAll("[data-slot='sidebar.footer.action'] > [data-slot-item] > *")) markCarrier(child, SIDEBAR_CARRIER_MARKS.badge, child.querySelector("[data-cordis-badge]") !== null);
		}
		function clearSidebarCarriers() {
			const selector = Object.values(SIDEBAR_CARRIER_MARKS).map((attribute) => `[${attribute}]`).join(", ");
			for (const element of document.querySelectorAll(selector)) for (const attribute of Object.values(SIDEBAR_CARRIER_MARKS)) element.removeAttribute(attribute);
		}
		const bodyAttributeLeases = /* @__PURE__ */ new WeakMap();
		function createBodyAttributeLease(body, attribute, value = "") {
			const owner = Symbol(attribute);
			let active = false;
			return {
				acquire() {
					if (active) return;
					let attributes = bodyAttributeLeases.get(body);
					if (attributes === void 0) {
						attributes = /* @__PURE__ */ new Map();
						bodyAttributeLeases.set(body, attributes);
					}
					let state = attributes.get(attribute);
					if (state === void 0) {
						state = {
							originalValue: body.getAttribute(attribute),
							owners: /* @__PURE__ */ new Set(),
							value
						};
						attributes.set(attribute, state);
					}
					state.owners.add(owner);
					active = true;
					body.setAttribute(attribute, state.value);
				},
				release() {
					if (!active) return;
					active = false;
					const attributes = bodyAttributeLeases.get(body);
					const state = attributes?.get(attribute);
					if (state === void 0 || !state.owners.delete(owner)) return;
					if (state.owners.size > 0) {
						body.setAttribute(attribute, state.value);
						return;
					}
					attributes?.delete(attribute);
					if (attributes?.size === 0) bodyAttributeLeases.delete(body);
					if (body.getAttribute(attribute) !== state.value) return;
					if (state.originalValue === null) body.removeAttribute(attribute);
					else body.setAttribute(attribute, state.originalValue);
				}
			};
		}
		const PROJECTED_STATE_ATTRIBUTES = {
			activeConversation: "data-maid-conversation-active",
			cordisPanelOpen: "data-maid-cordis-panel-open",
			settingsOpen: "data-maid-settings-open",
			settingsInSidebar: "data-maid-settings-in-sidebar",
			workspace: "data-maid-workspace"
		};
		const PROJECTED_STATE_SELECTOR = [
			ACTIVE_CONVERSATION_SELECTOR,
			WORKSPACE_SELECTOR,
			CORDIS_PANEL_SELECTOR,
			"[data-slot='main']",
			"[data-slot='sidebar.settings']",
			SETTINGS_PORTAL_DIALOG_SELECTOR
		].join(", ");
		/** Workspace decoration flags, listed so diff application iterates a fixed order. */
		const WORKSPACE_FLAGS = [
			"data-maid-workspace-group",
			"data-maid-workspace-row",
			"data-maid-workspace-nested",
			"data-maid-workspace-sessions",
			"data-maid-session-branch",
			"data-maid-selected-branch",
			BEFORE_SELECTED_BRANCH_FLAG,
			"data-maid-session-row",
			"data-maid-session-flat",
			"data-maid-session-first",
			"data-maid-session-last"
		];
		const WORKSPACE_FLAG_SELECTOR = WORKSPACE_FLAGS.map((flag) => `[${flag}]`).join(", ");
		const SIDEBAR_FOOTER_FLAG = "data-maid-sidebar-footer";
		const BACKDROP_PROPERTIES = [
			"--maid-boot-error-left-art",
			"--maid-boot-error-right-art",
			"--maid-palace-art",
			"--maid-sidebar-width",
			"--maid-top-trim-art",
			"--maid-bottom-trim-art",
			"--maid-bottom-crest-art",
			"--maid-bow-art",
			"--maid-new-session-art",
			"--maid-sidebar-swag-art",
			"--maid-sidebar-corner-art",
			"--maid-composer-frame-art",
			"--maid-composer-ribbon-left-cap-art",
			"--maid-composer-ribbon-left-fill-art",
			"--maid-composer-ribbon-right-fill-art",
			"--maid-composer-ribbon-right-cap-art",
			"--maid-composer-lace-art",
			"--maid-settings-frame-art",
			"--maid-workspace-crest-art",
			"--maid-workspace-ribbon-art"
		];
		function createCharacterStage() {
			const stage = document.createElement("div");
			stage.dataset.skinChrome = "character-stage";
			stage.dataset.skinOwner = SKIN_OWNER;
			stage.setAttribute("aria-hidden", "true");
			const span = document.createElement("div");
			span.dataset.skinChrome = "character-span";
			const left = document.createElement("img");
			left.dataset.maidCharacter = "left";
			left.alt = "";
			left.src = MAID_ATELIER_MAID_LEFT;
			const right = document.createElement("img");
			right.dataset.maidCharacter = "right";
			right.alt = "";
			right.src = MAID_ATELIER_MAID_RIGHT;
			const vision = document.createElement("img");
			vision.dataset.maidCharacter = "vision";
			vision.alt = "";
			vision.src = MAID_ATELIER_MAID_RIGHT_VISION;
			stage.append(span, left, right, vision);
			return stage;
		}
		/**
		* Seat the character stage (palace + both maids) inside the conversation
		* column. The stage is a first child at z-index 0; the ConversationRoot
		* paints above it by DOM order once the skin gives it `position: relative`
		* without a z-index (no new stacking context, so fixed popups keep their
		* page-level tier). The column is the chat-owning box, so any layout push
		* (right/bottom workbenches) moves the artwork with the chat instead of
		* leaving it fixed to the viewport. When the column has not mounted yet the
		* stage waiter returns false; the conversation-column mutation path retries
		* once the chat area appears or is replaced.
		*/
		function ensureChatAreaStage(stage) {
			const chat = document.querySelector(CONVERSATION_COLUMN_SELECTOR);
			if (!chat) return false;
			if (stage.parentElement !== chat) chat.prepend(stage);
			return true;
		}
		/**
		* The skin is composed for the official root layout, whose frame holds the
		* conversation column as a direct child. A plugin may register its own `root`
		* slot instead; the skin does not adapt to that layout, it only stops relying
		* on the stage and translucent surfaces that need the official frame.
		*/
		function hasForeignRootLayout() {
			const frame = document.querySelector("[id='root'] > [data-slot='root'] > :first-child");
			return frame !== null && frame.querySelector(`:scope > ${CONVERSATION_COLUMN_SELECTOR}`) === null;
		}
		function ensureChatAreaChrome(decoratedElements, ...chrome) {
			const chat = document.querySelector(CONVERSATION_COLUMN_SELECTOR);
			if (!chat) return false;
			if (!chat.hasAttribute(CHAT_COLUMN_FLAG)) {
				chat.setAttribute(CHAT_COLUMN_FLAG, "");
				decoratedElements.add(chat);
			}
			for (const element of chrome) if (element.parentElement !== chat) chat.append(element);
			return true;
		}
		const laceAttributes = {
			"data-skin-chrome": "composer-lace",
			"data-skin-owner": SKIN_OWNER,
			"aria-hidden": "true"
		};
		function ComposerLace() {
			return (0, react.createElement)("div", laceAttributes, (0, react.createElement)("span", { "data-maid-composer-lace-center": "" }));
		}
		function syncUnslottedLace(rails, ownedNodes) {
			const unslotted = new Set(document.querySelectorAll("[data-composer-card]:not(:has(> [data-composer-overlay]))"));
			for (const [card, rail] of rails) {
				if (unslotted.has(card) && rail.parentElement === card) continue;
				rail.remove();
				ownedNodes.delete(rail);
				rails.delete(card);
			}
			for (const card of unslotted) {
				if (rails.has(card)) continue;
				const rail = document.createElement("div");
				for (const [name, value] of Object.entries(laceAttributes)) rail.setAttribute(name, value);
				const center = document.createElement("span");
				center.dataset.maidComposerLaceCenter = "";
				rail.append(center);
				rails.set(card, rail);
				ownedNodes.add(rail);
				card.prepend(rail);
			}
		}
		function hasAcceleratedWebGL() {
			if (typeof WebGLRenderingContext === "undefined") return false;
			const canvas = document.createElement("canvas");
			const options = { failIfMajorPerformanceCaveat: true };
			for (const kind of ["webgl2", "webgl"]) try {
				const context = canvas.getContext(kind, options);
				if (context === null) continue;
				context.getExtension("WEBGL_lose_context")?.loseContext();
				return true;
			} catch {}
			return false;
		}
		function createSidebarCorners() {
			const corners = document.createElement("div");
			corners.dataset.skinChrome = "sidebar-corners";
			corners.dataset.skinOwner = SKIN_OWNER;
			corners.setAttribute("aria-hidden", "true");
			for (const position of [
				"top-left",
				"top-right",
				"bottom-right",
				"bottom-left"
			]) {
				const corner = document.createElement("span");
				corner.dataset.skinCorner = position;
				corners.append(corner);
			}
			return corners;
		}
		/**
		* Place the whale-free DeepSeek Harness wordmark at the left of the
		* frameless title bar (Web-app overlay / desktop shell), mirroring the
		* sidebar brand at a smaller scale.
		*/
		function decorateTitlebarBrand(ownedNodes) {
			const titlebar = document.querySelector("[class*='titlebar']");
			if (!titlebar) return;
			if (titlebar.querySelector("[data-skin-chrome='titlebar-brand']")) return;
			const brand = document.createElement("span");
			brand.dataset.skinChrome = "titlebar-brand";
			brand.dataset.skinOwner = SKIN_OWNER;
			brand.setAttribute("aria-hidden", "true");
			brand.innerHTML = MAID_ATELIER_TITLEBAR_BRAND;
			ownedNodes.add(brand);
			titlebar.prepend(brand);
		}
		function decorateSidebar(ownedNodes, decoratedElements) {
			const sidebar = document.querySelector(SIDEBAR_COLUMN_SELECTOR);
			const sidebarRoot = sidebar?.querySelector(":scope > div");
			if (!sidebar || !sidebarRoot) return;
			const settingsSlot = sidebar.querySelector("[data-slot='sidebar.settings']");
			let footer;
			if (settingsSlot) {
				let candidate = settingsSlot.parentElement;
				while (candidate && candidate !== sidebar) {
					if (candidate.querySelector("[data-slot='sidebar.footer.action']")) {
						footer = candidate;
						break;
					}
					candidate = candidate.parentElement;
				}
			}
			sidebar.querySelectorAll(`[${SIDEBAR_FOOTER_FLAG}]`).forEach((element) => {
				if (element === footer) return;
				delete element.dataset.maidSidebarFooter;
				decoratedElements.delete(element);
			});
			if (footer && !footer.hasAttribute(SIDEBAR_FOOTER_FLAG)) {
				footer.dataset.maidSidebarFooter = "";
				decoratedElements.add(footer);
			}
			if (!sidebarRoot.querySelector("[data-skin-chrome='sidebar-corners']")) {
				const corners = createSidebarCorners();
				ownedNodes.add(corners);
				sidebarRoot.prepend(corners);
			}
			if (!sidebarRoot.querySelector("[data-skin-chrome='sidebar-mascot']")) {
				const mascot = document.createElement("img");
				mascot.dataset.skinChrome = "sidebar-mascot";
				mascot.dataset.skinOwner = SKIN_OWNER;
				mascot.setAttribute("aria-hidden", "true");
				mascot.alt = "";
				mascot.src = MAID_ATELIER_CHIBI;
				ownedNodes.add(mascot);
				sidebarRoot.prepend(mascot);
			}
		}
		function decorateWorkspaceTree(decoratedElements) {
			for (const element of decoratedElements) {
				if (element.isConnected) continue;
				element.removeAttribute(SIDEBAR_FOOTER_FLAG);
				for (const flag of WORKSPACE_FLAGS) element.removeAttribute(flag);
				decoratedElements.delete(element);
			}
			const sidebar = document.querySelector(SIDEBAR_COLUMN_SELECTOR);
			if (!sidebar) return;
			const current = /* @__PURE__ */ new Map();
			sidebar.querySelectorAll(WORKSPACE_FLAG_SELECTOR).forEach((element) => {
				const flags = /* @__PURE__ */ new Set();
				for (const flag of WORKSPACE_FLAGS) if (element.hasAttribute(flag)) flags.add(flag);
				current.set(element, flags);
			});
			const desired = /* @__PURE__ */ new Map();
			const claim = (element, flag) => {
				let flags = desired.get(element);
				if (!flags) {
					flags = /* @__PURE__ */ new Set();
					desired.set(element, flags);
				}
				flags.add(flag);
			};
			sidebar.querySelectorAll("[role='tree']").forEach((tree) => {
				const rows = [...tree.querySelectorAll("[role='treeitem']")];
				if (tree.matches("[class*='flatList']") && !rows.some((row) => row.hasAttribute("aria-expanded"))) {
					rows.filter((row) => row.hasAttribute("aria-selected")).forEach((sessionRow) => {
						claim(sessionRow, "data-maid-session-row");
						claim(sessionRow, "data-maid-session-flat");
					});
					return;
				}
				const sessionsByGroup = /* @__PURE__ */ new Map();
				rows.forEach((row) => {
					const group = row.closest("[class*='groupSection']");
					if (row.hasAttribute("aria-expanded")) {
						claim(row, "data-maid-workspace-row");
						if (group) {
							claim(group, "data-maid-workspace-group");
							if (group.parentElement?.closest("[class*='groupSection']")) claim(row, "data-maid-workspace-nested");
						}
					} else if (row.hasAttribute("aria-selected")) {
						claim(row, "data-maid-session-row");
						if (group) {
							const branch = row.closest("[class*='groupSection'] > *");
							claim(branch, "data-maid-session-branch");
							if (row.getAttribute("aria-selected") === "true") {
								claim(branch, "data-maid-selected-branch");
								let prev = branch.previousElementSibling;
								while (prev instanceof HTMLElement) {
									claim(prev, BEFORE_SELECTED_BRANCH_FLAG);
									prev = prev.previousElementSibling;
								}
							}
							const sessions = sessionsByGroup.get(group) ?? [];
							sessions.push(row);
							sessionsByGroup.set(group, sessions);
						}
					}
				});
				for (const [group, sessionRows] of sessionsByGroup) {
					claim(group, "data-maid-workspace-sessions");
					if (sessionRows[0]) claim(sessionRows[0], "data-maid-session-first");
					if (sessionRows.at(-1)) claim(sessionRows.at(-1), "data-maid-session-last");
				}
			});
			const touched = /* @__PURE__ */ new Set([...current.keys(), ...desired.keys()]);
			for (const element of touched) {
				const before = current.get(element);
				const after = desired.get(element);
				const exiting = element.closest("[inert], [aria-hidden='true']") !== null;
				if (before !== void 0) {
					for (const flag of before) if (!after?.has(flag) && !exiting) element.removeAttribute(flag);
				}
				if (after !== void 0) {
					for (const flag of after) if (!before?.has(flag)) element.setAttribute(flag, "");
					if (after.size > 0) decoratedElements.add(element);
				} else if (exiting) decoratedElements.add(element);
			}
		}
		const inject = ["layout", "slots"];
		function MaidHeadline({ children }) {
			return (0, react.createElement)("span", { "data-maid-hero-title": "" }, children);
		}
		/**
		* Apply the skin-owned background and independently retractable chrome.
		* @param ctx - owning context whose effect retracts every DOM and CSS write.
		*/
		function apply(ctx) {
			const body = document.body;
			ctx.slots.inject(HEADLINE_SLOT, () => ctx.slots.register({
				name: HEADLINE_SLOT,
				id: "maid-atelier-headline",
				order: -100
			}, MaidHeadline));
			ctx.slots.inject(INPUT_OVERLAY_SLOT, () => ctx.slots.register({
				name: INPUT_OVERLAY_SLOT,
				id: "maid-atelier-lace",
				order: -100
			}, ComposerLace));
			installPanelPageState(ctx, body, "data-maid-panel-page");
			installMaidRelationalMarkers(ctx);
			ctx.effect(() => installMaidCustomization(), "ui-skin-maid-atelier: customization declaration");
			ctx.effect(() => installMaidBootError(), "ui-skin-maid-atelier: boot failure presentation");
			const originalTitle = document.title;
			const layoutResizeLease = createBodyAttributeLease(body, "data-maid-layout-resizing");
			const lowPowerLease = createBodyAttributeLease(body, "data-maid-low-power");
			const foreignShellLease = createBodyAttributeLease(body, "data-maid-shell", "foreign");
			const previous = /* @__PURE__ */ new Map();
			for (const property of BACKDROP_PROPERTIES) previous.set(property, body.style.getPropertyValue(property));
			const previousProjectedStates = /* @__PURE__ */ new Map();
			for (const attribute of Object.values(PROJECTED_STATE_ATTRIBUTES)) previousProjectedStates.set(attribute, body.getAttribute(attribute));
			const ownedNodes = /* @__PURE__ */ new Set();
			const decoratedElements = /* @__PURE__ */ new Set();
			const characterStage = createCharacterStage();
			ownedNodes.add(characterStage);
			ctx.effect(() => installMaidCharacterFit(characterStage), "ui-skin-maid-atelier: column-fit character exit");
			const composerLaceRails = /* @__PURE__ */ new Map();
			let themeColorMeta = null;
			let previousThemeColor;
			let themeColorObserver;
			let observedSidebar;
			let observedTitlebar;
			let cachedTitlebarHeight;
			let resizeObserver;
			let composerPhase;
			let composerMotionTimer;
			let viewportResizeTimer;
			let handleViewportResize;
			let railSearchFocusFrame;
			let recoverRailSearchFocus;
			let settingsBackdropFrame;
			let observer;
			let taggedSettingsOverlay = null;
			let taggedWorkspaceHeader = null;
			const taggedSettingsAncestors = /* @__PURE__ */ new Set();
			const hoveredBranchPredecessors = /* @__PURE__ */ new Set();
			let hoveredBranch = null;
			let focusedBranch = null;
			let hoverBranchFrame;
			let titlebarOverlay;
			let syncTitlebarHeight;
			let titlebarSyncFrame;
			let disposeMaidTableCards = () => {};
			let disposeMaidMarkdownWidth = () => {};
			const clearHoverBranchMarks = () => {
				for (const el of hoveredBranchPredecessors) el.removeAttribute(BEFORE_HOVER_BRANCH_FLAG);
				hoveredBranchPredecessors.clear();
				hoveredBranch = null;
				focusedBranch = null;
			};
			const syncHoverBranchMarks = () => {
				hoverBranchFrame = void 0;
				const next = /* @__PURE__ */ new Set();
				for (const branch of [hoveredBranch, focusedBranch]) {
					if (!branch?.parentElement?.hasAttribute("data-maid-workspace-sessions")) continue;
					let prev = branch.previousElementSibling;
					while (prev !== null) {
						next.add(prev);
						prev = prev.previousElementSibling;
					}
				}
				for (const el of hoveredBranchPredecessors) {
					if (next.has(el)) continue;
					el.removeAttribute(BEFORE_HOVER_BRANCH_FLAG);
					hoveredBranchPredecessors.delete(el);
				}
				for (const el of next) {
					if (hoveredBranchPredecessors.has(el)) continue;
					el.setAttribute(BEFORE_HOVER_BRANCH_FLAG, "");
					hoveredBranchPredecessors.add(el);
				}
			};
			const scheduleHoverBranchMarks = () => {
				if (hoverBranchFrame !== void 0) return;
				if (typeof requestAnimationFrame === "function") hoverBranchFrame = requestAnimationFrame(syncHoverBranchMarks);
				else syncHoverBranchMarks();
			};
			const branchOf = (target) => target instanceof Element ? target.closest("[data-maid-session-branch]") : null;
			const setHoveredBranch = (branch) => {
				if (branch === hoveredBranch) return;
				hoveredBranch = branch;
				scheduleHoverBranchMarks();
			};
			const setFocusedBranch = (branch) => {
				if (branch === focusedBranch) return;
				focusedBranch = branch;
				scheduleHoverBranchMarks();
			};
			const onBranchHover = (event) => {
				setHoveredBranch(branchOf(event.target));
			};
			const onBranchLeave = (event) => {
				setHoveredBranch(branchOf(event.relatedTarget));
			};
			const onBranchFocus = (event) => {
				setFocusedBranch(branchOf(event.target));
			};
			const onBranchBlur = (event) => {
				setFocusedBranch(branchOf(event.relatedTarget));
			};
			const clearSettingsAncestors = () => {
				for (const el of taggedSettingsAncestors) el.removeAttribute(SETTINGS_ANCESTOR_FLAG);
				taggedSettingsAncestors.clear();
			};
			const clearScrollStateFlags = () => {
				for (const el of document.querySelectorAll(`[${SCROLL_NO_FLOW_FLAG}], [${SCROLL_HAS_OVERLAY_FLAG}], [${TURN_RAIL_FLAG}]`)) {
					el.removeAttribute(SCROLL_NO_FLOW_FLAG);
					el.removeAttribute(SCROLL_HAS_OVERLAY_FLAG);
					el.removeAttribute(TURN_RAIL_FLAG);
				}
			};
			ctx.effect(() => () => {
				delete body.dataset.dshMaidAtelier;
				delete body.dataset.maidComposerMotion;
				delete body.dataset.maidSidebarCompact;
				delete body.dataset.maidSidebarSize;
				for (const [attribute, value] of previousProjectedStates) if (value === null) body.removeAttribute(attribute);
				else body.setAttribute(attribute, value);
				disposeMaidComposerCapsule();
				disposeMaidComposerScroll();
				disposeMaidTableCards();
				disposeMaidMarkdownWidth();
				if (hoverBranchFrame !== void 0 && typeof cancelAnimationFrame === "function") cancelAnimationFrame(hoverBranchFrame);
				hoverBranchFrame = void 0;
				document.removeEventListener("pointerover", onBranchHover);
				document.removeEventListener("pointerout", onBranchLeave);
				document.removeEventListener("focusin", onBranchFocus);
				document.removeEventListener("focusout", onBranchBlur);
				clearHoverBranchMarks();
				clearSettingsAncestors();
				clearScrollStateFlags();
				taggedWorkspaceHeader?.removeAttribute(WORKSPACE_HEADER_FLAG);
				taggedWorkspaceHeader = null;
				if (composerMotionTimer !== void 0) clearTimeout(composerMotionTimer);
				if (viewportResizeTimer !== void 0) clearTimeout(viewportResizeTimer);
				if (handleViewportResize !== void 0) window.removeEventListener("resize", handleViewportResize);
				layoutResizeLease.release();
				lowPowerLease.release();
				foreignShellLease.release();
				if (railSearchFocusFrame !== void 0) cancelAnimationFrame(railSearchFocusFrame);
				if (recoverRailSearchFocus !== void 0) document.removeEventListener("click", recoverRailSearchFocus);
				observer?.disconnect();
				for (const tip of body.querySelectorAll("[data-maid-action-tip]")) {
					tip.removeAttribute("popover");
					tip.removeAttribute("data-maid-action-tip");
				}
				clearSidebarCarriers();
				taggedSettingsOverlay?.removeAttribute(SETTINGS_OVERLAY_ATTRIBUTE);
				taggedSettingsOverlay = null;
				themeColorObserver?.disconnect();
				if (titlebarOverlay !== void 0 && syncTitlebarHeight !== void 0) titlebarOverlay.removeEventListener("geometrychange", syncTitlebarHeight);
				if (titlebarSyncFrame !== void 0) cancelAnimationFrame(titlebarSyncFrame);
				titlebarSyncFrame = void 0;
				resizeObserver?.disconnect();
				for (const [property, value] of previous) body.style.setProperty(property, value);
				ownedNodes.forEach((element) => element.remove());
				composerLaceRails.clear();
				decoratedElements.forEach((element) => {
					delete element.dataset.maidSidebarFooter;
					element.removeAttribute(CHAT_COLUMN_FLAG);
					for (const flag of WORKSPACE_FLAGS) element.removeAttribute(flag);
				});
				if (themeColorMeta?.isConnected && themeColorMeta.content === SKIN_SYSTEM_CHROME_COLOR) themeColorMeta.content = previousThemeColor ?? "";
				if (document.title === SKIN_TITLE) document.title = originalTitle;
			}, "ui-skin-maid-atelier: layered background and ornament");
			document.addEventListener("pointerover", onBranchHover, { passive: true });
			document.addEventListener("pointerout", onBranchLeave, { passive: true });
			document.addEventListener("focusin", onBranchFocus, { passive: true });
			document.addEventListener("focusout", onBranchBlur, { passive: true });
			handleViewportResize = () => {
				layoutResizeLease.acquire();
				if (viewportResizeTimer !== void 0) clearTimeout(viewportResizeTimer);
				viewportResizeTimer = setTimeout(() => {
					layoutResizeLease.release();
					viewportResizeTimer = void 0;
				}, VIEWPORT_RESIZE_SETTLE_MS);
			};
			window.addEventListener("resize", handleViewportResize);
			if (!hasAcceleratedWebGL()) lowPowerLease.acquire();
			const syncSystemChrome = () => {
				const meta = document.head.querySelector("meta[name=\"theme-color\"]");
				if (meta === null) return;
				if (meta !== themeColorMeta) {
					themeColorMeta = meta;
					previousThemeColor = meta.content;
				}
				if (meta.content !== SKIN_SYSTEM_CHROME_COLOR) meta.content = SKIN_SYSTEM_CHROME_COLOR;
			};
			themeColorObserver = new MutationObserver(syncSystemChrome);
			themeColorObserver.observe(document.head, {
				attributes: true,
				attributeFilter: ["content"],
				childList: true,
				subtree: true
			});
			syncSystemChrome();
			body.dataset.dshMaidAtelier = "";
			ctx.effect(() => installMaidComposerDismiss(body), "ui-skin-maid-atelier: composer stats dismissal");
			const disposeMaidComposerCapsule = installMaidComposerCapsule(body);
			const disposeMaidComposerScroll = installMaidComposerScroll(body);
			const settingsNavigation = createMaidSettingsNavigation(body);
			ctx.effect(() => settingsNavigation.dispose, "ui-skin-maid-atelier: settings navigation hint");
			ctx.effect(() => installMaidMobileDrawerAutoClose(body), "ui-skin-maid-atelier: mobile drawer auto-close");
			ctx.effect(() => installMaidMobileViewport(body), "ui-skin-maid-atelier: phone viewport");
			disposeMaidTableCards = installMaidTableCards(ctx).dispose;
			disposeMaidMarkdownWidth = installMaidMarkdownWidth(ctx).dispose;
			body.style.setProperty("--maid-top-trim-art", `url(${MAID_ATELIER_TOP_TRIM_TILE})`);
			body.style.setProperty("--maid-boot-error-left-art", `url(${MAID_BOOT_ERROR_LEFT})`);
			body.style.setProperty("--maid-boot-error-right-art", `url(${MAID_BOOT_ERROR_RIGHT})`);
			body.style.setProperty("--maid-bottom-trim-art", `url(${MAID_ATELIER_BOTTOM_TRIM_TILE})`);
			body.style.setProperty("--maid-bottom-crest-art", `url(${MAID_ATELIER_BOTTOM_CREST})`);
			body.style.setProperty("--maid-bow-art", `url(${MAID_ATELIER_BOW_CLEAN})`);
			body.style.setProperty("--maid-new-session-art", `url(${MAID_ATELIER_NEW_SESSION})`);
			body.style.setProperty("--maid-sidebar-swag-art", `url(${MAID_ATELIER_SIDEBAR_SWAG})`);
			body.style.setProperty("--maid-sidebar-corner-art", `url(${MAID_ATELIER_SIDEBAR_CORNER})`);
			body.style.setProperty("--maid-composer-frame-art", `url(${MAID_ATELIER_COMPOSER_FRAME_SHELL})`);
			body.style.setProperty("--maid-composer-ribbon-left-cap-art", `url(${MAID_ATELIER_COMPOSER_RIBBON_LEFT_CAP})`);
			body.style.setProperty("--maid-composer-ribbon-left-fill-art", `url(${MAID_ATELIER_COMPOSER_RIBBON_LEFT_FILL})`);
			body.style.setProperty("--maid-composer-ribbon-right-fill-art", `url(${MAID_ATELIER_COMPOSER_RIBBON_RIGHT_FILL})`);
			body.style.setProperty("--maid-composer-ribbon-right-cap-art", `url(${MAID_ATELIER_COMPOSER_RIBBON_RIGHT_CAP})`);
			body.style.setProperty("--maid-composer-lace-art", `url(${MAID_ATELIER_COMPOSER_LACE_TILE})`);
			body.style.setProperty("--maid-settings-frame-art", `url(${MAID_ATELIER_SETTINGS_FRAME})`);
			body.style.setProperty("--maid-workspace-crest-art", `url(${MAID_ATELIER_WORKSPACE_SHIELD})`);
			body.style.setProperty("--maid-workspace-ribbon-art", `url(${MAID_ATELIER_WORKSPACE_RIBBON})`);
			const syncBackdrop = () => {
				const next = `url(${body.hasAttribute("data-ds-dark-theme") ? MAID_ATELIER_PALACE_DARK : MAID_ATELIER_PALACE_LIGHT})`;
				if (body.style.getPropertyValue("--maid-palace-art") !== next) body.style.setProperty("--maid-palace-art", next);
			};
			syncBackdrop();
			const widthSheet = document.createElement("style");
			widthSheet.dataset.skinChrome = "sidebar-width-rule";
			widthSheet.dataset.skinOwner = SKIN_OWNER;
			ownedNodes.add(widthSheet);
			document.head.append(widthSheet);
			const widthTargets = [
				SIDEBAR_COLUMN_SELECTOR,
				"[data-cordis-panel]",
				"[data-maid-settings-backdrop-frame]",
				"[data-maid-table-lightbox]"
			].map((target) => `body[data-dsh-maid-atelier] ${target}`).join(", ");
			widthSheet.sheet.insertRule(`${widthTargets} { --maid-sidebar-width: 280px; --maid-sidebar-swag-height: clamp(54px, calc(var(--maid-sidebar-width) * 0.2575), 94px); --maid-sidebar-mascot-width: min(320px, calc(var(--maid-sidebar-width) * 0.82)); }`);
			const appendRule = (rule) => {
				widthSheet.sheet.insertRule(rule, widthSheet.sheet.cssRules.length);
			};
			appendRule("body[data-dsh-maid-atelier] { --maid-titlebar-height: 0px; }");
			appendRule("body[data-dsh-maid-atelier] [class*=\"frame\"][data-wco] { grid-template-rows: env(titlebar-area-height, 40px) 1fr; }");
			appendRule("body[data-dsh-maid-atelier] [class*=\"frame\"][data-desktop] { grid-template-rows: 32px 1fr; }");
			appendRule("body[data-dsh-maid-atelier] [class*=\"frame\"] [class*=\"handle\"] { top: var(--maid-titlebar-height, 0px); }");
			appendRule("body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-skin-chrome=character-stage] { filter: brightness(var(--maid-scene-brightness-light, 0.8)); }");
			appendRule("body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) { --maid-process-ink: #33456f; }");
			appendRule("html[data-maid-plain-process=on] body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-step-process-content] > [data-chat-anchor-key] { background: transparent !important; border-radius: 0; box-shadow: none; color: var(--maid-process-ink) !important; -webkit-backdrop-filter: none; backdrop-filter: none; }");
			appendRule("html[data-maid-plain-process=on] body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-step-process-content] > [data-chat-anchor-key] :is(span, p, div, a, code, strong, em) { color: inherit !important; }");
			appendRule("html[data-maid-plain-process=on] body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-chat-flow-kind=turn-process] { opacity: 1 !important; color: var(--maid-process-ink) !important; }");
			appendRule("html[data-maid-plain-process=on] body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-chat-flow-kind=turn-process] [data-turn-process] { color: inherit !important; font-weight: 500; background: transparent !important; border-radius: 0; -webkit-backdrop-filter: none; backdrop-filter: none; }");
			appendRule("body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-chat-flow-kind=assistant-step] > * > * > * > div[class*=markdown] { background: rgba(248, 250, 255, 0.55) !important; -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }");
			const widthRuleTemplates = [
				{
					index: 0,
					source: `${widthTargets} { --maid-sidebar-width: 280px; --maid-sidebar-swag-height: clamp(54px, calc(var(--maid-sidebar-width) * 0.2575), 94px); --maid-sidebar-mascot-width: min(320px, calc(var(--maid-sidebar-width) * 0.82)); }`,
					selectorOnly: widthTargets
				},
				{
					index: 2,
					source: "body[data-dsh-maid-atelier] [class*=\"frame\"][data-wco] { grid-template-rows: env(titlebar-area-height, 40px) 1fr; }",
					selectorOnly: "body[data-dsh-maid-atelier] [class*=\"frame\"][data-wco]"
				},
				{
					index: 3,
					source: "body[data-dsh-maid-atelier] [class*=\"frame\"][data-desktop] { grid-template-rows: 32px 1fr; }",
					selectorOnly: "body[data-dsh-maid-atelier] [class*=\"frame\"][data-desktop]"
				},
				{
					index: 4,
					source: "body[data-dsh-maid-atelier] [class*=\"frame\"] [class*=\"handle\"] { top: var(--maid-titlebar-height, 0px); }",
					selectorOnly: "body[data-dsh-maid-atelier] [class*=\"frame\"] [class*=\"handle\"]"
				},
				{
					index: 11,
					source: "body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-chat-flow-kind=assistant-step] > * > * > * > div[class*=markdown] { background: rgba(248, 250, 255, 0.55) !important; -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }",
					selectorOnly: "body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-chat-flow-kind=assistant-step] > * > * > * > div[class*=markdown]"
				}
			];
			let widthRule = widthSheet.sheet.cssRules[0];
			const titlebarRule = widthSheet.sheet.cssRules[1];
			const setRuleProperty = (rule, name, value) => {
				if (rule.style.getPropertyValue(name) !== value) rule.style.setProperty(name, value);
			};
			const recompileWidthSheet = (classes) => {
				if (classes.size === 0 || !widthSheet.sheet) return;
				const sheet = widthSheet.sheet;
				for (const entry of widthRuleTemplates) {
					const existing = sheet.cssRules[entry.index];
					if (!existing) continue;
					const compiledProbe = compileStylesheetText(`${entry.selectorOnly}{--p:1}`, classes);
					if (!compiledProbe) continue;
					const braceIdx = compiledProbe.indexOf("{");
					if (braceIdx <= 0) continue;
					const nextSelector = compiledProbe.slice(0, braceIdx);
					if (nextSelector === existing.selectorText) continue;
					const decls = existing.style.cssText;
					sheet.deleteRule(entry.index);
					sheet.insertRule(`${nextSelector} { ${decls} }`, entry.index);
					if (entry.index === 0) widthRule = sheet.cssRules[0];
				}
			};
			installMaidStyleCompiler(ctx, {
				pluginId: PLUGIN_ID,
				onClassesUpdated: recompileWidthSheet
			});
			const measureTitlebarHeight = () => {
				if (cachedTitlebarHeight !== void 0 && observedTitlebar?.isConnected) {
					setRuleProperty(titlebarRule, "--maid-titlebar-height", `${cachedTitlebarHeight}px`);
					return;
				}
				if (document.documentElement.hasAttribute("data-windows-titlebar")) {
					const winHeight = document.documentElement.style.getPropertyValue("--dsh-windows-titlebar-height").trim();
					if (winHeight !== "") {
						setRuleProperty(titlebarRule, "--maid-titlebar-height", winHeight);
						return;
					}
				}
				const overlayRect = titlebarOverlay?.getTitlebarAreaRect?.();
				if (overlayRect && overlayRect.height > 0) {
					setRuleProperty(titlebarRule, "--maid-titlebar-height", `${overlayRect.height}px`);
					return;
				}
				if ((observedTitlebar?.isConnected === true || document.querySelector(TITLEBAR_SELECTOR) !== null) && resizeObserver !== void 0) {
					if (document.querySelector("[class*='frame'][data-desktop]") !== null) setRuleProperty(titlebarRule, "--maid-titlebar-height", "32px");
					return;
				}
				const columns = document.querySelector(SIDEBAR_COLUMN_SELECTOR);
				if (columns !== null) {
					const top = columns.getBoundingClientRect().top;
					if (top > 0) {
						setRuleProperty(titlebarRule, "--maid-titlebar-height", `${top}px`);
						return;
					}
				}
				if (document.querySelector("[class*='frame'][data-desktop]") !== null) {
					setRuleProperty(titlebarRule, "--maid-titlebar-height", "32px");
					return;
				}
				setRuleProperty(titlebarRule, "--maid-titlebar-height", "0px");
			};
			syncTitlebarHeight = () => {
				if (titlebarSyncFrame !== void 0) return;
				titlebarSyncFrame = requestAnimationFrame(() => {
					titlebarSyncFrame = void 0;
					measureTitlebarHeight();
				});
			};
			titlebarOverlay = navigator.windowControlsOverlay;
			titlebarOverlay?.addEventListener("geometrychange", syncTitlebarHeight);
			const applySidebarWidth = (width) => {
				if (width <= 0) return;
				const roundPx = (value) => `${Math.round(value * 100) / 100}px`;
				const nextSize = width <= 120 ? "rail" : width <= 220 ? "narrow" : "wide";
				const compact = width <= 104;
				if (roundPx(width) === widthRule.style.getPropertyValue("--maid-sidebar-width") && body.dataset.maidSidebarSize === nextSize && body.hasAttribute("data-maid-sidebar-compact") === compact) return;
				setRuleProperty(widthRule, "--maid-sidebar-width", roundPx(width));
				if (body.dataset.maidSidebarSize !== nextSize) body.dataset.maidSidebarSize = nextSize;
				if (body.hasAttribute("data-maid-sidebar-compact") !== compact) body.toggleAttribute("data-maid-sidebar-compact", compact);
			};
			const clearSidebarWidth = () => {
				setRuleProperty(widthRule, "--maid-sidebar-width", "0px");
				if (body.dataset.maidSidebarSize !== "rail") body.dataset.maidSidebarSize = "rail";
				if (!body.hasAttribute("data-maid-sidebar-compact")) body.toggleAttribute("data-maid-sidebar-compact", true);
			};
			const syncSettingsAncestors = () => {
				const inSidebar = body.hasAttribute(PROJECTED_STATE_ATTRIBUTES.settingsInSidebar);
				const next = /* @__PURE__ */ new Set();
				if (inSidebar) {
					let cursor = (document.querySelector(SETTINGS_SLOT_DIALOG_SELECTOR)?.closest("[data-slot='sidebar.settings']"))?.parentElement ?? null;
					while (cursor !== null && cursor !== body) {
						next.add(cursor);
						if (cursor.matches("[class*='frame']")) break;
						cursor = cursor.parentElement;
					}
				}
				for (const el of taggedSettingsAncestors) if (!next.has(el)) el.removeAttribute(SETTINGS_ANCESTOR_FLAG);
				for (const el of next) if (!taggedSettingsAncestors.has(el)) el.setAttribute(SETTINGS_ANCESTOR_FLAG, "");
				taggedSettingsAncestors.clear();
				for (const el of next) taggedSettingsAncestors.add(el);
			};
			const syncConversationScrollState = () => {
				const scrolls = document.querySelectorAll("[data-conversation-scroll]");
				for (const scroll of scrolls) {
					const noFlow = scroll.querySelector("[data-chat-flow], [data-dsh-better-display]") === null;
					if (scroll.hasAttribute(SCROLL_NO_FLOW_FLAG) !== noFlow) scroll.toggleAttribute(SCROLL_NO_FLOW_FLAG, noFlow);
					const hasOverlay = scroll.querySelector("[data-conversation-composer-overlay]") !== null;
					if (scroll.hasAttribute(SCROLL_HAS_OVERLAY_FLAG) !== hasOverlay) scroll.toggleAttribute(SCROLL_HAS_OVERLAY_FLAG, hasOverlay);
				}
				const nextRails = /* @__PURE__ */ new Set();
				for (const flow of document.querySelectorAll("[data-phase='active'] [data-chat-flow]")) {
					const rail = findTurnRail(flow);
					if (rail !== null && rail.closest("[data-phase='active']") !== null) nextRails.add(rail);
				}
				for (const el of document.querySelectorAll(`[${TURN_RAIL_FLAG}]`)) if (!nextRails.has(el)) el.removeAttribute(TURN_RAIL_FLAG);
				for (const el of nextRails) if (!el.hasAttribute(TURN_RAIL_FLAG)) el.setAttribute(TURN_RAIL_FLAG, "");
			};
			const syncProjectedState = () => {
				const set = (attribute, active) => {
					if (body.hasAttribute(attribute) !== active) body.toggleAttribute(attribute, active);
				};
				set(PROJECTED_STATE_ATTRIBUTES.activeConversation, document.querySelector(ACTIVE_CONVERSATION_SELECTOR) !== null);
				const workspaceTabs = document.querySelector(WORKSPACE_SELECTOR);
				const workspaceHeader = workspaceTabs?.closest("header") ?? null;
				set(PROJECTED_STATE_ATTRIBUTES.workspace, workspaceTabs !== null);
				if (workspaceHeader !== taggedWorkspaceHeader) {
					taggedWorkspaceHeader?.removeAttribute(WORKSPACE_HEADER_FLAG);
					workspaceHeader?.setAttribute(WORKSPACE_HEADER_FLAG, "");
					taggedWorkspaceHeader = workspaceHeader;
				}
				set(PROJECTED_STATE_ATTRIBUTES.cordisPanelOpen, document.querySelector(CORDIS_PANEL_SELECTOR) !== null);
				set(PROJECTED_STATE_ATTRIBUTES.settingsOpen, document.querySelector(SETTINGS_DIALOG_SELECTOR) !== null);
				set(PROJECTED_STATE_ATTRIBUTES.settingsInSidebar, document.querySelector(SETTINGS_SLOT_DIALOG_SELECTOR) !== null);
				syncSettingsAncestors();
				const portalMask = document.querySelector(SETTINGS_PORTAL_DIALOG_SELECTOR)?.parentElement ?? null;
				const portalLayer = portalMask?.parentElement ?? null;
				const overlay = portalMask !== null && portalLayer?.parentElement === body && portalLayer.hasAttribute(DOCUMENT_PORTAL_ATTRIBUTE) && portalMask.getAttribute("role") === "presentation" ? portalMask : null;
				if (overlay !== taggedSettingsOverlay) {
					taggedSettingsOverlay?.removeAttribute(SETTINGS_OVERLAY_ATTRIBUTE);
					overlay?.setAttribute(SETTINGS_OVERLAY_ATTRIBUTE, "");
					taggedSettingsOverlay = overlay;
				}
			};
			let observedChatArea;
			const ensureResizeObserved = () => {
				if (!resizeObserver) return false;
				let titlebarChanged = false;
				const sidebar = document.querySelector(SIDEBAR_COLUMN_SELECTOR);
				if (sidebar !== observedSidebar) {
					if (observedSidebar) resizeObserver.unobserve(observedSidebar);
					observedSidebar = sidebar ?? void 0;
					if (sidebar) resizeObserver.observe(sidebar);
					titlebarChanged = true;
				}
				const chat = document.querySelector(CONVERSATION_COLUMN_SELECTOR);
				if (chat !== observedChatArea) {
					if (observedChatArea) resizeObserver.unobserve(observedChatArea);
					observedChatArea = chat ?? void 0;
					if (chat) resizeObserver.observe(chat);
				}
				const titlebar = document.querySelector(TITLEBAR_SELECTOR);
				if (titlebar !== observedTitlebar) {
					if (observedTitlebar) resizeObserver.unobserve(observedTitlebar);
					observedTitlebar = titlebar ?? void 0;
					cachedTitlebarHeight = void 0;
					if (titlebar) resizeObserver.observe(titlebar);
					titlebarChanged = true;
				}
				return titlebarChanged;
			};
			recoverRailSearchFocus = (event) => {
				const target = event.target instanceof Element ? event.target.closest("button[class*='searchButton']") : null;
				const railSearch = target?.closest("[class*='search']");
				if (target === null || railSearch === null || railSearch.querySelector("input[class*='searchInput']") !== null) return;
				if (railSearchFocusFrame !== void 0) cancelAnimationFrame(railSearchFocusFrame);
				const startedAt = performance.now();
				const recover = () => {
					railSearchFocusFrame = void 0;
					const input = document.querySelector(`${SIDEBAR_COLUMN_SELECTOR} input[class*='searchInput']`);
					const searchRoot = input?.closest("[class*='search']");
					if (input !== null && input !== void 0 && searchRoot !== null && searchRoot !== void 0) {
						searchRoot.click();
						input.focus({ preventScroll: true });
						return;
					}
					if (performance.now() - startedAt < 500) railSearchFocusFrame = requestAnimationFrame(recover);
				};
				railSearchFocusFrame = requestAnimationFrame(recover);
			};
			document.addEventListener("click", recoverRailSearchFocus);
			if (typeof ResizeObserver !== "undefined") resizeObserver = new ResizeObserver((entries) => {
				for (const entry of entries) if (entry.target === observedSidebar) {
					const width = entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
					applySidebarWidth(width);
				} else if (entry.target === observedTitlebar) {
					const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
					if (height > 0 && height !== cachedTitlebarHeight) {
						cachedTitlebarHeight = height;
						setRuleProperty(titlebarRule, "--maid-titlebar-height", `${height}px`);
					}
				} else if (entry.target === observedChatArea) handleViewportResize?.();
			});
			const syncComposerMotion = () => {
				const next = document.querySelector("[data-phase='hero'], [data-phase='active']")?.dataset.phase;
				if (next !== "hero" && next !== "active") return;
				if (composerPhase !== void 0 && composerPhase !== next) {
					body.dataset.maidComposerMotion = next === "active" ? "dock" : "rise";
					if (composerMotionTimer !== void 0) clearTimeout(composerMotionTimer);
					composerMotionTimer = setTimeout(() => {
						delete body.dataset.maidComposerMotion;
						composerMotionTimer = void 0;
					}, 560);
				}
				composerPhase = next;
			};
			const syncSettingsBackdropFrame = () => {
				settingsNavigation.synchronize();
				const mask = document.querySelector(SETTINGS_SLOT_DIALOG_SELECTOR)?.parentElement?.querySelector(SETTINGS_MASK_SELECTOR) ?? null;
				const overlay = mask?.parentElement;
				if (overlay === void 0 || overlay === null) {
					settingsBackdropFrame?.remove();
					return;
				}
				if (settingsBackdropFrame === void 0) {
					settingsBackdropFrame = createSidebarCorners();
					settingsBackdropFrame.dataset.maidSettingsBackdropFrame = "";
					ownedNodes.add(settingsBackdropFrame);
				}
				if (settingsBackdropFrame.parentElement !== overlay) overlay.insertBefore(settingsBackdropFrame, mask);
			};
			const topTrim = document.createElement("div");
			topTrim.dataset.skinChrome = "top-trim";
			topTrim.dataset.skinOwner = SKIN_OWNER;
			topTrim.setAttribute("aria-hidden", "true");
			const landingTrimLayer = document.createElement("div");
			landingTrimLayer.dataset.skinTrimLayer = "landing";
			const workspaceTrimLayer = document.createElement("div");
			workspaceTrimLayer.dataset.skinTrimLayer = "workspace";
			topTrim.append(landingTrimLayer, workspaceTrimLayer);
			ownedNodes.add(topTrim);
			const bottomTrim = document.createElement("div");
			bottomTrim.dataset.skinChrome = "bottom-trim";
			bottomTrim.dataset.skinOwner = SKIN_OWNER;
			bottomTrim.setAttribute("aria-hidden", "true");
			ownedNodes.add(bottomTrim);
			const syncShellKind = () => {
				if (hasForeignRootLayout()) foreignShellLease.acquire();
				else foreignShellLease.release();
			};
			decorateTitlebarBrand(ownedNodes);
			decorateSidebar(ownedNodes, decoratedElements);
			decorateWorkspaceTree(decoratedElements);
			syncShellKind();
			ensureChatAreaStage(characterStage);
			ensureChatAreaChrome(decoratedElements, topTrim, bottomTrim);
			syncUnslottedLace(composerLaceRails, ownedNodes);
			ensureResizeObserved();
			measureTitlebarHeight();
			if (resizeObserver === void 0) {
				const initialSidebar = document.querySelector(SIDEBAR_COLUMN_SELECTOR);
				if (initialSidebar) applySidebarWidth(initialSidebar.getBoundingClientRect().width);
			}
			syncComposerMotion();
			syncSettingsBackdropFrame();
			syncProjectedState();
			syncConversationScrollState();
			const syncSidebarDecorations = () => {
				decorateTitlebarBrand(ownedNodes);
				decorateSidebar(ownedNodes, decoratedElements);
				decorateWorkspaceTree(decoratedElements);
				ensureChatAreaStage(characterStage);
				ensureChatAreaChrome(decoratedElements, topTrim, bottomTrim);
				if (ensureResizeObserved()) syncTitlebarHeight?.();
				const sidebar = document.querySelector(SIDEBAR_COLUMN_SELECTOR);
				if (sidebar === null) clearSidebarWidth();
				else if (resizeObserver === void 0) applySidebarWidth(sidebar.getBoundingClientRect().width);
				syncSidebarCarriers();
			};
			const isSkinChrome = (node) => node instanceof Element && node.getAttribute("data-skin-owner") === SKIN_OWNER;
			const nodeTouches = (node, selector) => node instanceof Element && (node.matches(selector) || node.querySelector(selector) !== null);
			const isConversationPhaseRoot = (element) => {
				if (!(element instanceof HTMLElement) || !element.hasAttribute("data-phase")) return false;
				return element.querySelector("[data-conversation-scroll]")?.closest("[data-phase]") === element;
			};
			const sidebarChromeSelector = `${SIDEBAR_COLUMN_SELECTOR}, [class*='titlebar']`;
			const composerSelector = "[data-phase='hero'], [data-phase='active'], [data-composer-card]";
			observer = new MutationObserver((records) => {
				let sidebarStructureChanged = false;
				let workspaceStateChanged = false;
				let backdropChanged = false;
				let composerChanged = false;
				let chatStructureChanged = false;
				let settingsStateChanged = false;
				let projectedStateChanged = false;
				let rootLayoutChanged = false;
				for (const record of records) {
					const target = record.target instanceof Element ? record.target : void 0;
					if (target?.closest(TERMINAL_SELECTOR) !== null) continue;
					if (record.type === "attributes") {
						if (record.attributeName === "data-dsh-better-display") syncConversationScrollState();
						const conversationPhaseChanged = record.attributeName === "data-phase" && isConversationPhaseRoot(target);
						if (record.attributeName === "aria-expanded" && target !== void 0 && target.closest("[data-slot='sidebar.settings']") !== null) {
							settingsStateChanged = true;
							projectedStateChanged = true;
						} else if ((record.attributeName === "aria-expanded" || record.attributeName === "aria-selected") && target !== void 0 && target.closest(SIDEBAR_COLUMN_SELECTOR) !== null) workspaceStateChanged = true;
						else if (record.attributeName === "data-ds-dark-theme" && record.target === body) backdropChanged = true;
						else if (conversationPhaseChanged) composerChanged = true;
						if (conversationPhaseChanged || record.attributeName === "data-cordis-panel" || record.attributeName === "data-slot" || record.attributeName === "role" || record.attributeName === "data-chat-flow" || record.attributeName === "data-dsh-better-display") projectedStateChanged = true;
						continue;
					}
					for (const tip of record.addedNodes) if (tip instanceof HTMLElement && tip.getAttribute("role") === "tooltip" && tip.isConnected && typeof tip.showPopover === "function" && tip.matches("[data-turn-tail] > [data-clock='end'] [data-side]:not([popover])")) {
						tip.setAttribute("data-maid-action-tip", "");
						tip.popover = "manual";
						tip.showPopover();
					}
					const appNodes = [...record.addedNodes, ...record.removedNodes].filter((node) => node instanceof Element && !isSkinChrome(node));
					if (!rootLayoutChanged && appNodes.length > 0 && (target?.id === "root" || target?.parentElement?.id === "root")) rootLayoutChanged = true;
					if (!sidebarStructureChanged && appNodes.length > 0 && (target !== void 0 && target.closest(SIDEBAR_COLUMN_SELECTOR) !== null || appNodes.some((node) => nodeTouches(node, sidebarChromeSelector)))) sidebarStructureChanged = true;
					if (!composerChanged && appNodes.length > 0 && (target !== void 0 && target.closest(composerSelector) !== null || appNodes.some((node) => nodeTouches(node, composerSelector)))) composerChanged = true;
					if (!chatStructureChanged && appNodes.length > 0 && (target !== void 0 && target.closest(CONVERSATION_COLUMN_SELECTOR) !== null || appNodes.some((node) => nodeTouches(node, CONVERSATION_COLUMN_SELECTOR)))) chatStructureChanged = true;
					if (!settingsStateChanged && appNodes.length > 0 && target !== void 0 && (target.closest(SETTINGS_OWNER_SELECTOR) !== null || target === body && appNodes.some((node) => node.hasAttribute(DOCUMENT_PORTAL_ATTRIBUTE)))) settingsStateChanged = true;
					if (!projectedStateChanged && appNodes.length > 0 && (appNodes.some((node) => nodeTouches(node, PROJECTED_STATE_SELECTOR)) || target?.matches("header, [data-slot='main'], [data-slot='sidebar.settings']") === true)) projectedStateChanged = true;
				}
				if (rootLayoutChanged) syncShellKind();
				if (projectedStateChanged || settingsStateChanged) syncProjectedState();
				if (!sidebarStructureChanged && settingsStateChanged) syncSidebarCarriers();
				if (sidebarStructureChanged) syncSidebarDecorations();
				else if (workspaceStateChanged) decorateWorkspaceTree(decoratedElements);
				if (!sidebarStructureChanged && chatStructureChanged) {
					ensureChatAreaStage(characterStage);
					ensureChatAreaChrome(decoratedElements, topTrim, bottomTrim);
					ensureResizeObserved();
				}
				if (chatStructureChanged || projectedStateChanged || composerChanged) {
					if (!(!projectedStateChanged && records.every((record) => {
						if (record.type === "attributes") return false;
						const target = record.target instanceof Element ? record.target : null;
						return target !== null && target.closest("[data-chat-flow]") !== null;
					}))) syncConversationScrollState();
				}
				if (backdropChanged) syncBackdrop();
				if (composerChanged) {
					if (records.some((record) => record.type === "childList" && (record.target instanceof Element && record.target.hasAttribute("data-composer-card") || [...record.addedNodes, ...record.removedNodes].some((node) => nodeTouches(node, "[data-composer-card]"))))) syncUnslottedLace(composerLaceRails, ownedNodes);
					syncComposerMotion();
				}
				if (settingsStateChanged || projectedStateChanged) syncSettingsBackdropFrame();
			});
			observer.observe(body, {
				attributes: true,
				attributeFilter: [
					"aria-expanded",
					"aria-selected",
					"data-cordis-panel",
					"data-chat-flow",
					"data-ds-dark-theme",
					"data-dsh-better-display",
					"data-phase",
					"data-slot",
					"role"
				],
				childList: true,
				subtree: true
			});
			syncSidebarCarriers();
			installMaidPageIcons(ctx);
			installMaidPlatformCaption(ctx, body);
			document.title = SKIN_TITLE;
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	},
	meta: () => ({ stylesheets: {
		"src/client/boot-error.module.css": { text: () => "body[data-dsh-maid-atelier] [data-dsh-boot][data-maid-boot-error]{box-sizing:border-box;background:radial-gradient(#edf2fb,#d5e1f2);grid-template-columns:minmax(0,480px);grid-template-areas:\"RN379q_report\";place-content:center;align-items:center;gap:24px;padding:clamp(20px,3vw,48px);display:grid;overflow:auto}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-dsh-boot][data-maid-boot-error]{background:radial-gradient(#1b3057,#080f25)}body[data-dsh-maid-atelier] [data-maid-boot-error]>div{box-sizing:border-box;border:1px solid var(--maid-gold);background:var(--maid-glass);width:100%;min-width:0;max-height:calc(100dvh - 96px);box-shadow:var(--maid-shadow);overflow-wrap:anywhere;border-radius:20px;grid-area:RN379q_report;padding:clamp(20px,3vw,36px);overflow:auto}body[data-dsh-maid-atelier] [data-maid-boot-error]>div>div{min-width:0;max-width:100%}html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]{--maid-boot-figure-height:min(76dvh, 700px, calc((100vw - 580px) * 1.4));grid-template-areas:\"RN379q_left RN379q_report RN379q_right\";grid-template-columns:calc(var(--maid-boot-figure-height) * .29) minmax(280px, 480px) calc(var(--maid-boot-figure-height) * .33);align-items:start;gap:0}html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]>div{z-index:1;margin-top:calc(var(--maid-boot-figure-height) * .4);max-height:calc(100dvh - 96px - var(--maid-boot-figure-height) * .4);background:#f4f7fc}html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier][data-ds-dark-theme] [data-maid-boot-error]>div{background:#182a49}html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]:before,html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]:after{content:\"\";width:calc(var(--maid-boot-figure-height) * .5);height:var(--maid-boot-figure-height);pointer-events:none;background:50%/contain no-repeat;justify-self:start;display:block}html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]:before{background-image:var(--maid-boot-error-left-art);grid-area:RN379q_left}html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]:after{margin-left:calc(var(--maid-boot-figure-height) * -.175);background-image:var(--maid-boot-error-right-art);grid-area:RN379q_right}@media (width<=860px){html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]{--maid-boot-figure-height:min(34dvh, 260px);grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:\"RN379q_left RN379q_right\"\"RN379q_report RN379q_report\";align-content:start;gap:12px 24px}html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]:before,html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]:after{width:100%;margin-left:0}html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]>div{max-height:none;margin-top:0}}@media (width<=420px){html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]{--maid-boot-figure-height:min(22dvh, 150px);grid-template-columns:minmax(0,1fr);grid-template-areas:\"RN379q_report\"\"RN379q_left\"\"RN379q_right\";row-gap:8px}html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]:before,html:not([data-dsh-whale-maid-art=hidden]) body[data-dsh-maid-atelier] [data-maid-boot-error]:after{width:min(100%,200px);height:var(--maid-boot-figure-height);justify-self:center}}" },
		"src/client/maid-atelier.module.css": { text: () => "body[data-dsh-maid-atelier]{color:#172347;--maid-navy-950:#091333;--maid-navy-900:#10204d;--maid-navy-800:#1c326b;--maid-indigo:#526aa8;--maid-periwinkle:#8ea5da;--maid-porcelain:#f8f6f0;--maid-gold:#c5a468;--maid-gold-soft:#e2cfaa;--maid-ink:#172347;--maid-workspace-font:Georgia, \"Times New Roman\", serif;--maid-glass:#f8faffad;--maid-reading-surface:#f9fbffc7;--maid-shadow:0 18px 54px #0f1e4833, 0 2px 8px #0f1e481f;background-color:#dce6f5}body[data-dsh-maid-atelier],body[data-dsh-maid-atelier] :is(dialog,[role=dialog]:not([data-slot=sidebar]>*),[role=alertdialog],[role=menu],[data-menu-material],[data-radix-popper-content-wrapper]>*){--dsw-alias-bg-base:transparent;--dsw-alias-bg-layer-1:#f8faffb8;--dsw-alias-bg-layer-2:#ebf0fad6;--dsw-alias-bg-layer-3:#e0e7f6e0;--dsw-alias-bg-overlay:#f8fafff5;--dsw-alias-border-l1:#475b912e;--dsw-alias-border-l2-darkmode-thin:#475b9140;--dsw-alias-border-l2:#475b914d;--dsw-alias-border-l3:#c5a468a3;--dsw-alias-brand-primary:#526aa8;--dsw-alias-brand-text:#172347;--dsw-alias-button-elevated-fill:#fffdf8e0;--dsw-alias-button-floating-fill:#fffdf8f0;--dsw-alias-button-floating-hover:#ece6d8;--dsw-alias-button-info-fill:#536eae;--dsw-alias-button-info-hover:#405a99;--dsw-alias-interactive-bg-active:#c5a4683d;--dsw-alias-interactive-bg-hover:#677eb71f;--dsw-alias-interactive-bg-hover-solid:#e2e8f5;--dsw-alias-label-primary:#172347;--dsw-alias-label-primary-bluish:#243866;--dsw-alias-label-secondary:#4d5d7f;--dsw-alias-label-tertiary:#52658c;--dsw-alias-label-caption:#55688c;--dsw-alias-label-deep-diving:#526aa8;--dsw-alias-menu-group-header-fill:#e0e7f6f0;--dsw-alias-state-business-primary:#536eae;--dsw-alias-state-business-tertiary:#e1e7f5;--dsw-shadow-lv2:var(--maid-shadow);--dsw-specific-input-major:#fffdf8d1;--dsw-specific-selector:#e2e8f6e6;--dsw-specific-sidebar-fill:#0b1942e0;--dsw-alias-label-primary-foreground:#fff;--dsw-alias-button-primary-fill:#526aa8;--dsw-alias-button-primary-hover:#405a99;--dsw-alias-state-error-primary:#c52d3b;--dsw-alias-state-error-secondary:#c52d3b;--dsw-alias-link:#405a99;--dsw-alias-label-dimmed:#8995ad;--dsw-alias-markdown-tag:#e0e7f6;--dsw-alias-bg-module-platform:#ebf0fa;--dsw-specific-menu:var(--dsw-alias-bg-layer-3);--dsw-alias-label-primary-dimmed:#172347;--dsw-alias-label-primary-inverted:#fff;--dsw-alias-menu-icon:#243866;--dsw-alias-button-contrast-fill:#243866;--dsw-alias-button-ghost-active-fill:#e2e8f5;--dsw-alias-button-ghost-active-hover:#d3ddef;--dsw-alias-button-ghost-active-border:#6f7c99;--dsw-alias-button-primary-dimmed:#e2e8f5;--dsw-alias-state-success-primary:#247650;--dsw-alias-state-success-secondary:#247650;--dsw-alias-state-success-tertiary:#e0f3e9;--dsw-alias-state-warn-primary:#815c18;--dsw-alias-state-warn-secondary:#815c18;--dsw-alias-state-warn-label:#815c18;--dsw-alias-state-warn-tertiary:#faf0d8}body[data-dsh-maid-atelier][data-ds-dark-theme]{color:#e5eaf6;--maid-glass:#0d193bbd;--maid-reading-surface:#0a122ac7;--maid-shadow:0 18px 58px #00000061, 0 2px 10px #0000004d;background-color:#080f27}body[data-dsh-maid-atelier][data-ds-dark-theme],body[data-dsh-maid-atelier][data-ds-dark-theme] :where(dialog):not([data-maid-specificity-pad]):not([data-maid-specificity-pad]),body[data-dsh-maid-atelier][data-ds-dark-theme] [role=dialog]:not([data-slot=sidebar]>*),body[data-dsh-maid-atelier][data-ds-dark-theme] [role=alertdialog]:not([data-maid-specificity-pad]),body[data-dsh-maid-atelier][data-ds-dark-theme] [role=menu]:not([data-maid-specificity-pad]),body[data-dsh-maid-atelier][data-ds-dark-theme] [data-menu-material]:not([data-maid-specificity-pad]),body[data-dsh-maid-atelier][data-ds-dark-theme] [data-radix-popper-content-wrapper]>*{--dsw-alias-bg-base:transparent;--dsw-alias-bg-layer-1:#121f43e6;--dsw-alias-bg-layer-2:#182850eb;--dsw-alias-bg-layer-3:#20315bf0;--dsw-alias-bg-overlay:#0d193bf7;--dsw-alias-border-l1:#97a9d833;--dsw-alias-border-l2-darkmode-thin:#97a9d84d;--dsw-alias-border-l2:#97a9d857;--dsw-alias-border-l3:#d3b477a8;--dsw-alias-brand-primary:#9bb0e1;--dsw-alias-brand-text:#e7ecf7;--dsw-alias-button-elevated-fill:#1c2c54f0;--dsw-alias-button-floating-fill:#1f315cf5;--dsw-alias-button-floating-hover:#354d88;--dsw-alias-button-info-fill:#8ca4dc;--dsw-alias-button-info-hover:#a3b7e5;--dsw-alias-interactive-bg-active:#d3b4773d;--dsw-alias-interactive-bg-hover:#a4b7e524;--dsw-alias-interactive-bg-hover-solid:#293f78;--dsw-alias-label-primary:#e7ecf7;--dsw-alias-label-primary-bluish:#d5dff3;--dsw-alias-label-secondary:#bdc9e3;--dsw-alias-label-tertiary:#96a6c9;--dsw-alias-label-caption:#8b9bbd;--dsw-alias-label-deep-diving:#9bb0e1;--dsw-alias-menu-group-header-fill:#20315bf0;--dsw-alias-state-business-primary:#9bb0e1;--dsw-alias-state-business-tertiary:#293d73;--dsw-specific-input-major:#111e42e0;--dsw-specific-selector:#2d406fe6;--dsw-specific-sidebar-fill:#050d28e6;--dsw-alias-label-primary-foreground:#091333;--dsw-alias-button-primary-fill:#9bb0e1;--dsw-alias-button-primary-hover:#b7c6e8;--dsw-alias-state-error-primary:#ff8e98;--dsw-alias-state-error-secondary:#ff8e98;--dsw-alias-link:#b7c6e8;--dsw-alias-label-dimmed:#7f90b4;--dsw-alias-markdown-tag:#293f78;--dsw-alias-bg-module-platform:#20315b;--dsw-specific-menu:var(--dsw-alias-bg-layer-3);--dsw-alias-label-primary-dimmed:#e7ecf7;--dsw-alias-label-primary-inverted:#091333;--dsw-alias-menu-icon:#d5dff3;--dsw-alias-button-contrast-fill:#e7ecf7;--dsw-alias-button-ghost-active-fill:#293f78;--dsw-alias-button-ghost-active-hover:#354d88;--dsw-alias-button-ghost-active-border:#96a6c9;--dsw-alias-button-primary-dimmed:#293f78;--dsw-alias-state-success-primary:#79cca4;--dsw-alias-state-success-secondary:#79cca4;--dsw-alias-state-success-tertiary:#123e30;--dsw-alias-state-warn-primary:#f0cf8c;--dsw-alias-state-warn-secondary:#f0cf8c;--dsw-alias-state-warn-label:#f0cf8c;--dsw-alias-state-warn-tertiary:#45371b}body[data-dsh-maid-atelier][data-maid-shell=foreign]{--dsw-alias-bg-base:#e7edf8;--dsw-alias-bg-layer-1:#f5f7fc;--dsw-alias-bg-layer-2:#ebf0fa;--dsw-alias-bg-layer-3:#e0e7f6;--dsw-specific-sidebar-fill:#0b1942;--dsw-specific-menu:var(--dsw-alias-bg-layer-1)}body[data-dsh-maid-atelier][data-ds-dark-theme][data-maid-shell=foreign]{--dsw-alias-bg-base:#0a132f;--dsw-alias-bg-layer-1:#121f43;--dsw-alias-bg-layer-2:#182850;--dsw-alias-bg-layer-3:#20315b;--dsw-specific-sidebar-fill:#050d28}body[data-dsh-maid-atelier] [id=root]{background:0 0;position:relative}body[data-dsh-maid-atelier] [data-shell-overlay]{--dsw-alias-bg-base:#e7edf8;z-index:50}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-shell-overlay]{--dsw-alias-bg-base:#0a132f}body[data-dsh-maid-atelier] [data-shell-leading]{z-index:22}body[data-dsh-maid-atelier] [data-skin-chrome=character-stage]{--maid-character-edge:clamp(8px, 1.5%, 24px);z-index:0;pointer-events:none;contain:strict;background:var(--maid-palace-art) center bottom / cover no-repeat;position:absolute;inset:0;overflow:hidden}body[data-dsh-maid-atelier] [data-skin-chrome=character-span]{inset:0 var(--maid-character-edge);position:absolute}body[data-dsh-maid-atelier] [class*=centerCol]{position:relative}body[data-dsh-maid-atelier] [class*=centerCol] [data-phase=hero],body[data-dsh-maid-atelier] [class*=centerCol] [data-phase=active],body[data-dsh-maid-atelier] [class*=centerCol] [data-phase=settling]{isolation:auto;position:relative}body[data-dsh-maid-atelier] [data-maid-character]{z-index:1;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 20px 24px #1b2c5b24);width:auto;max-width:none;transition:translate .62s cubic-bezier(.22,.78,.2,1),bottom .62s cubic-bezier(.22,.78,.2,1),height .62s cubic-bezier(.22,.78,.2,1),opacity .42s;display:block;position:absolute}body[data-dsh-maid-atelier] [data-maid-character=left]{bottom:0;left:var(--maid-character-edge);height:96%}body[data-dsh-maid-atelier] [data-maid-character=right],body[data-dsh-maid-atelier] [data-maid-character=vision]{right:var(--maid-character-edge);height:92%;bottom:0}html:not([data-dsh-whale-maid-flash-glasses=on]) body[data-dsh-maid-atelier] [data-maid-character=vision],html[data-dsh-whale-maid-flash-glasses=on] body[data-dsh-maid-atelier] [data-maid-character=right]{visibility:hidden}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-maid-character]{filter:brightness(.84)saturate(.92)drop-shadow(0 22px 28px #0000004d)}body[data-dsh-maid-atelier][data-maid-conversation-active] [data-maid-character=left]{opacity:.9;height:64%}body[data-dsh-maid-atelier][data-maid-conversation-active] [data-maid-character=right],body[data-dsh-maid-atelier][data-maid-conversation-active] [data-maid-character=vision]{opacity:.9;height:62%}@media (width<=1080px){body[data-dsh-maid-atelier] [data-maid-character]{opacity:.74}}@media (width<=700px){html[data-dsh-whale-maid-model-exit=enabled] body[data-dsh-maid-atelier] [data-maid-character]{max-width:calc(100% - 48px)}body[data-dsh-maid-atelier][data-maid-conversation-active] [data-maid-character=left]{height:46%}body[data-dsh-maid-atelier][data-maid-conversation-active] [data-maid-character=right],body[data-dsh-maid-atelier][data-maid-conversation-active] [data-maid-character=vision]{height:44%}}@media (width<=700px) and (orientation:portrait){body[data-dsh-maid-atelier]:not([data-maid-conversation-active]) [data-maid-character]{opacity:.66;height:62%}}body[data-dsh-maid-atelier][data-maid-layout-resizing] [data-maid-character]{transition:none}body[data-dsh-maid-atelier][data-maid-low-power] [data-maid-character]{filter:none;transition:opacity .18s}html[data-dsh-whale-maid-art=hidden] body[data-dsh-maid-atelier] [data-maid-character]{visibility:hidden;opacity:0!important}html[data-dsh-whale-maid-model-exit=enabled][data-dsh-whale-model=pro] body[data-dsh-maid-atelier] [data-maid-character=right],html[data-dsh-whale-maid-model-exit=enabled][data-dsh-whale-model=pro] body[data-dsh-maid-atelier] [data-maid-character=vision]{opacity:0;translate:100vw}html[data-dsh-whale-maid-model-exit=enabled][data-dsh-whale-model=flash] body[data-dsh-maid-atelier] [data-maid-character=left]{opacity:0;translate:-100vw}html[data-dsh-whale-model=pro] body[data-dsh-maid-atelier][data-maid-figures-crowded] [data-maid-character=right],html[data-dsh-whale-model=pro] body[data-dsh-maid-atelier][data-maid-figures-crowded] [data-maid-character=vision]{opacity:0;translate:100vw}html:not([data-dsh-whale-model=pro]) body[data-dsh-maid-atelier][data-maid-figures-crowded] [data-maid-character=left]{opacity:0;translate:-100vw}@media (width<=700px){html[data-dsh-whale-maid-model-exit=enabled][data-dsh-whale-model] body[data-dsh-maid-atelier] [data-maid-character]{opacity:0;visibility:hidden;transition:opacity .24s,visibility 0s linear .24s;translate:none}html[data-dsh-whale-maid-model-exit=enabled][data-dsh-whale-model=pro] body[data-dsh-maid-atelier] [data-maid-character=left],html[data-dsh-whale-maid-model-exit=enabled][data-dsh-whale-model=flash]:not([data-dsh-whale-maid-flash-glasses=on]) body[data-dsh-maid-atelier] [data-maid-character=right],html[data-dsh-whale-maid-model-exit=enabled][data-dsh-whale-model=flash][data-dsh-whale-maid-flash-glasses=on] body[data-dsh-maid-atelier] [data-maid-character=vision]{opacity:1;visibility:visible;transition-delay:0s}}@media (width<=700px) and (prefers-reduced-motion:reduce){html[data-dsh-whale-maid-model-exit=enabled][data-dsh-whale-model] body[data-dsh-maid-atelier] [data-maid-character]{transition:none}}body[data-dsh-maid-atelier] [data-skin-chrome=top-trim]{z-index:1;pointer-events:none;contain:paint;height:76px;position:absolute;inset:0 0 auto;overflow:hidden}body[data-dsh-maid-atelier] [data-skin-trim-layer]{transition:transform .52s cubic-bezier(.4,0,.2,1);position:absolute;inset:0}body[data-dsh-maid-atelier] [data-skin-trim-layer=landing]{background:var(--maid-top-trim-art) left 6px / auto 51px repeat-x;height:56px;transform:translateY(0)}body[data-dsh-maid-atelier] [data-skin-trim-layer=landing]:before{content:\"\";background:var(--maid-top-trim-art) left -4px / auto 149px repeat-x;height:26px;position:absolute;inset:0 0 auto}body[data-dsh-maid-atelier] [data-skin-trim-layer=workspace]{background:var(--maid-top-trim-art) left -4px / auto 149px repeat-x;height:76px;transform:translateY(-100%)}body[data-dsh-maid-atelier][data-maid-workspace] [data-skin-trim-layer=landing]{transform:translateY(-100%)}body[data-dsh-maid-atelier][data-maid-workspace] [data-skin-trim-layer=workspace]{transform:translateY(0)}body[data-dsh-maid-atelier][data-maid-composer-motion] [data-skin-trim-layer]{will-change:transform}body[data-dsh-maid-atelier] [data-skin-trim-layer=landing]:after{content:\"\";background:var(--maid-bow-art) center / contain no-repeat;filter:drop-shadow(0 3px 6px #040b2352);width:80px;height:42px;position:absolute;top:7px;left:calc(50% - 4px);transform:translate(-50%)}body[data-dsh-maid-atelier] [data-skin-chrome=bottom-trim]{opacity:1;z-index:1;pointer-events:none;background:var(--maid-bottom-trim-art) left bottom / auto 30px repeat-x;contain:paint;height:60px;transition:transform .52s cubic-bezier(.22,.78,.2,1),opacity .16s ease-out;position:absolute;inset:auto 0 0;transform:translateY(0)}body[data-dsh-maid-atelier][data-maid-conversation-active] [data-skin-chrome=bottom-trim]{opacity:0;transform:translateY(100%)}body[data-dsh-maid-atelier][data-maid-composer-motion] [data-skin-chrome=bottom-trim]{will-change:transform}body[data-dsh-maid-atelier] :where([data-maid-chat-column]){overflow:clip}body[data-dsh-maid-atelier] [data-skin-chrome=bottom-trim]:after{content:\"\";background:var(--maid-bottom-crest-art) center / contain no-repeat;filter:drop-shadow(0 3px 6px #040b2357);width:94px;height:54px;position:absolute;bottom:0;left:calc(50% - 4px);transform:translate(-50%)}body[data-dsh-maid-atelier][data-maid-panel-page] [class*=centerCol]>[data-skin-chrome=top-trim] [data-skin-trim-layer]{transform:translateY(-100%)}body[data-dsh-maid-atelier][data-maid-panel-page] [class*=centerCol]>[data-skin-chrome=bottom-trim]{opacity:0;transform:translateY(100%)}body[data-dsh-maid-atelier] header[data-maid-workspace-header]{z-index:21;border-bottom:0;animation:.32s .11s backwards ahFhLW_maidAtelierWorkspaceHeaderEnter;position:relative}@keyframes ahFhLW_maidAtelierWorkspaceHeaderEnter{0%{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){body[data-dsh-maid-atelier] [data-skin-trim-layer],body[data-dsh-maid-atelier] [data-skin-chrome=top-trim],body[data-dsh-maid-atelier] [data-skin-chrome=bottom-trim]{transition:none}body[data-dsh-maid-atelier] header[data-maid-workspace-header],body[data-dsh-maid-atelier] [data-maid-workspace-row][data-maid-workspace-active]:before,body[data-dsh-maid-atelier] [data-maid-workspace-row][data-maid-workspace-active]>[class*=folder],body[data-dsh-maid-atelier] [data-maid-workspace-row][data-maid-workspace-active] [class*=projectText]{animation:none}}body[data-dsh-maid-atelier] [data-slot=conversation\\.header]>header{z-index:21;color:#f8f3e8;text-shadow:0 1px 3px #040b238c;position:relative}body[data-dsh-maid-atelier] [class*=centerCol] [data-phase=hero] [data-slot=conversation\\.header] [data-sidebar-right-expand]{position:relative;top:-11px}body[data-dsh-maid-atelier][data-maid-shell=foreign] [data-slot=conversation\\.header]>header{background-color:var(--dsw-alias-bg-base)}body[data-dsh-maid-atelier] [data-slot=conversation\\.header]>header button:not(:where(dialog *,[role=dialog] *,[role=alertdialog] *,[role=menu] *,[data-menu-material] *,[data-radix-popper-content-wrapper] *)){text-shadow:none}body[data-dsh-maid-atelier] [data-slot=conversation\\.header]>header button:not(:where(dialog *,[role=dialog] *,[role=alertdialog] *,[role=menu] *,[data-menu-material] *,[data-radix-popper-content-wrapper] *)):not([role=tab]):focus-visible{outline-offset:2px;border-radius:4px;outline:1px solid #ebcc8fdb;box-shadow:0 0 0 2px #061130ad}body[data-dsh-maid-atelier] [data-slot=conversation\\.header]>header>[data-slot=\"conversation.session.header\"] [data-conversation-tabs][role=tablist]>button[role=tab]{color:#d7def0;text-shadow:0 0 2px #040b23f2,0 0 6px #040b23bf,0 0 12px #040b2399;transition:color .18s}body[data-dsh-maid-atelier] [data-slot=conversation\\.header]>header>[data-slot=\"conversation.session.header\"] [data-conversation-tabs][role=tablist]>button[role=tab]:hover,body[data-dsh-maid-atelier] [data-slot=conversation\\.header]>header>[data-slot=\"conversation.session.header\"] [data-conversation-tabs][role=tablist]>button[role=tab][aria-selected=true]{color:#fff7e6}body[data-dsh-maid-atelier] [data-slot=conversation\\.header]>header>[data-slot=\"conversation.session.header\"] [data-conversation-tabs][role=tablist]>button[role=tab][aria-selected=true]:after{background:var(--maid-gold);box-shadow:0 0 8px #ebcc8f73}body[data-dsh-maid-atelier] [class*=sidebarCol]{--dsw-alias-scrollbar-bg-l2:#cdae6f94;--dsw-alias-scrollbar-hover-l2:#e8c77f;z-index:auto;background:#0a173b;border-right:0;position:relative;box-shadow:8px 0 34px #08113038,inset -1px 0 #fff5d7d1,inset -3px 0 #e2cfa6b8}body[data-dsh-maid-atelier] [class*=sidebarCol]>div{isolation:auto;background:radial-gradient(circle at 50% 14%,#5b77bc3b,#0000 31%),linear-gradient(#102456f7,#050e2bf5),repeating-linear-gradient(135deg,#ffffff07 0 1px,#0000 1px 7px);position:relative;overflow:hidden;box-shadow:inset 9px 0 16px #ffffff05,inset -8px 0 18px #00000042}html[data-platform=darwin] body[data-dsh-maid-atelier]:not([data-maid-shell=foreign]){--dsw-specific-menu:var(--dsw-alias-bg-layer-3)}html[data-platform=darwin] body[data-dsh-maid-atelier][data-maid-shell=foreign]{--dsw-specific-menu:var(--dsw-alias-bg-layer-1)}html[data-platform=darwin] body[data-dsh-maid-atelier] [class*=frame]:not([data-sidebar-drawer])>[class*=sidebarCol]{background:#0a173b}html[data-platform=darwin] body[data-dsh-maid-atelier] [data-slot=sidebar]>[class*=root]{background:var(--dsw-specific-sidebar-fill)}body[data-dsh-maid-atelier] [class*=sidebarCol]>div:before{content:\"\";z-index:0;pointer-events:none;background:0 0;border:0;position:absolute;inset:9px 7px 0}body[data-dsh-maid-atelier] [class*=sidebarCol]>div>:not([data-skin-chrome=sidebar-mascot],[data-skin-chrome=sidebar-corners],[role=tooltip]){z-index:2;position:relative}body[data-dsh-maid-atelier] [class*=sidebarCol]>div>[data-maid-tooltip-carrier],body[data-dsh-maid-atelier] [class*=sidebarCol]>div>[data-maid-workspace-active-carrier]{z-index:auto}body[data-dsh-maid-atelier] [data-maid-workspace-row][data-maid-workspace-active]{z-index:5}body[data-dsh-maid-atelier] [data-skin-chrome=sidebar-corners]{--maid-sidebar-frame-line-x:1.35px;--maid-sidebar-frame-line-y:1.25px;z-index:4;background:linear-gradient(90deg, #eed299f0, #be914bf5, #eed299f0) left 62px top 8.875px / calc(100% - 124px) var(--maid-sidebar-frame-line-y) no-repeat, linear-gradient(90deg, #eed299f0, #be914bf5, #eed299f0) left 62px bottom 8.875px / calc(100% - 124px) var(--maid-sidebar-frame-line-y) no-repeat, linear-gradient(180deg, #eed299f0, #be914bf5, #eed299f0) left 8.05px top 62px / var(--maid-sidebar-frame-line-x) calc(100% - 124px) no-repeat, linear-gradient(180deg, #eed299f0, #be914bf5, #eed299f0) right 8.05px top 62px / var(--maid-sidebar-frame-line-x) calc(100% - 124px) no-repeat;pointer-events:none;position:absolute;inset:0}body[data-dsh-maid-atelier] [data-skin-chrome=sidebar-corners]>[data-skin-corner]{background:var(--maid-sidebar-corner-art) top right / 130px 130px no-repeat;filter:drop-shadow(0 1px 1px #0207186b);transform-origin:50%;width:62px;height:62px;position:absolute}body[data-dsh-maid-atelier] [data-skin-corner=top-left]{top:1px;left:1px;transform:scaleX(-1)}body[data-dsh-maid-atelier] [data-skin-corner=top-right]{top:1px;right:1px}body[data-dsh-maid-atelier] [data-skin-corner=bottom-right]{bottom:1px;right:1px;transform:scaleY(-1)}body[data-dsh-maid-atelier] [data-skin-corner=bottom-left]{bottom:1px;left:1px;transform:scale(-1)}body[data-dsh-maid-atelier] [class*=sidebarCol] [class*=fade]{background:0 0}body[data-dsh-maid-atelier] [data-slot=sidebar\\.workspaces] [class*=treeBody]>[class*=list]{padding-bottom:var(--maid-sidebar-swag-height);-webkit-mask-image:linear-gradient(#000,#000),radial-gradient(75% 100% at 50% 0,#000 70%,#0000 100%);-webkit-mask-size:100% max(0px, calc(100% - var(--maid-sidebar-swag-height))), 100% min(100%, var(--maid-sidebar-swag-height));mask-image:linear-gradient(#000,#000),radial-gradient(75% 100% at 50% 0,#000 70%,#0000 100%);-webkit-mask-position:top,bottom;-webkit-mask-repeat:no-repeat;mask-size:100% max(0px, calc(100% - var(--maid-sidebar-swag-height))), 100% min(100%, var(--maid-sidebar-swag-height));mask-position:top,bottom;mask-repeat:no-repeat}html[data-maid-sidebar-lace=off] body[data-dsh-maid-atelier] [class*=sidebarCol]{--maid-sidebar-swag-height:0px}html[data-maid-sidebar-lace=off] body[data-dsh-maid-atelier] [data-slot=sidebar\\.workspaces] [class*=treeBody]>[class*=list]{-webkit-mask-image:none;mask-image:none}body[data-dsh-maid-atelier] [data-skin-chrome=sidebar-mascot]{left:52%;bottom:calc(var(--maid-sidebar-swag-height) + 94px);z-index:0;width:var(--maid-sidebar-mascot-width);object-fit:contain;object-position:center bottom;pointer-events:none;opacity:.92;filter:saturate()brightness(1.08)contrast(1.04)drop-shadow(0 5px 12px #0207183d);height:auto;max-height:38%;position:absolute;transform:translate(-50%)translateZ(0)}body[data-dsh-maid-atelier] [class*=centerCol]{background:0 0}body[data-dsh-maid-atelier] [class*=logoRow]{background:linear-gradient(135deg,#5c77bb42,#0000 44%),linear-gradient(#12285cfa,#071236fa);border:1px solid #e2cfaab8;border-radius:8px;min-height:60px;margin:8px 8px 0;padding:8px 8px 10px;box-shadow:inset 0 0 0 2px #081233e0,inset 0 0 0 3px #c5a46833,0 7px 18px #02071947}html[data-windows-titlebar] body[data-dsh-maid-atelier] [class*=root]:not([class*=collapsed])>[class*=logoRow]{height:60px;margin:8px 8px 0;padding:8px 8px 10px}html[data-platform=darwin] body[data-dsh-maid-atelier] [data-slot=sidebar]>[class*=root]:not([class*=collapsed])>[class*=topStrip]{z-index:6;position:relative}html[data-platform=darwin] body[data-dsh-maid-atelier] [data-slot=sidebar]>[class*=root]:not([class*=collapsed])>[class*=topStrip]+[class*=logoRow]{z-index:5;box-sizing:border-box;justify-content:flex-start;height:50px;min-height:50px;margin:-16px 8px 0;padding:0 48px 0 12px;position:relative}html[data-platform=darwin] body[data-dsh-maid-atelier] [data-slot=sidebar]>[class*=root]:not([class*=collapsed])>[class*=topStrip]+[class*=logoRow]:after{content:\"\";-webkit-app-region:no-drag;app-region:no-drag;width:40px;position:absolute;top:0;bottom:0;right:0}html[data-platform=darwin][data-fullscreen] body[data-dsh-maid-atelier] [data-slot=sidebar]>[class*=root]:not([class*=collapsed])>[class*=topStrip]{justify-content:flex-end}html[data-platform=darwin] body[data-dsh-maid-atelier] [data-slot=sidebar]>[class*=root]:not([class*=collapsed])>[class*=topStrip]>button[data-sidebar-toggle]{color:#ebd29e;background:linear-gradient(#354e8e80,#0a184299);border:0;border-left:1px solid #e2cfaa9e;border-radius:0 7px 7px 0;align-self:flex-start;width:40px;height:48px;margin:37px 5px 0 0;transform:none}html[data-platform=darwin] body[data-dsh-maid-atelier] [data-slot=sidebar]>[class*=root]:not([class*=collapsed])>[class*=topStrip]>button[data-sidebar-toggle] svg{width:18px;height:18px}html[data-platform=darwin] body[data-dsh-maid-atelier] [data-slot=sidebar]>[class*=root]:not([class*=collapsed])>[class*=topStrip]>button[data-sidebar-toggle]:hover,html[data-platform=darwin] body[data-dsh-maid-atelier] [data-slot=sidebar]>[class*=root]:not([class*=collapsed])>[class*=topStrip]>button[data-sidebar-toggle]:focus-visible{color:#fff4d9;background:linear-gradient(#5c77bb9e,#12285cbf)}body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-slot=\"sidebar.brand.mark\"],body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-slot=\"sidebar.brand.name\"]{color:#f3e3c0;--dsw-alias-label-primary-inverted:#10204d}body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-slot=\"sidebar.brand.mark\"]>svg,body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-slot=\"sidebar.brand.name\"]>svg{filter:drop-shadow(0 1px 2px #02081cb8);flex:none;transition:color .15s,filter .15s;display:block;overflow:visible}body[data-dsh-maid-atelier] [data-slot=\"sidebar.brand.name\"]>svg>rect{fill:#d7b46a;transition:fill .15s}body[data-dsh-maid-atelier] button:not([data-sidebar-toggle]):hover [data-slot=\"sidebar.brand.mark\"]>svg,body[data-dsh-maid-atelier] button:not([data-sidebar-toggle]):hover [data-slot=\"sidebar.brand.name\"]>svg,body[data-dsh-maid-atelier] button:not([data-sidebar-toggle]):focus-visible [data-slot=\"sidebar.brand.mark\"]>svg,body[data-dsh-maid-atelier] button:not([data-sidebar-toggle]):focus-visible [data-slot=\"sidebar.brand.name\"]>svg{color:#fff4d9;filter:drop-shadow(0 1px 3px #02081cd1)}body[data-dsh-maid-atelier] button:hover [data-slot=\"sidebar.brand.name\"]>svg>rect,body[data-dsh-maid-atelier] button:focus-visible [data-slot=\"sidebar.brand.name\"]>svg>rect{fill:#e6c77e}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [data-skin-chrome=sidebar-corners],body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [data-skin-chrome=sidebar-mascot]{display:none}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=logoRow]{min-height:54px;box-shadow:none;background:0 0;border:0;border-radius:0;justify-content:center;align-items:center;margin:0;padding:7px;display:flex}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=logoRow] [class*=toggle]{corner-shape:round;color:#ebd29e;background:linear-gradient(145deg,#4d67a97a,#071234d1);border:1px solid #e1bf7cc2;border-radius:50%;width:38px;height:38px;box-shadow:inset 0 0 0 2px #050f2dc2,0 3px 10px #01071847}@media (hover:none){body[data-dsh-maid-atelier] [class*=sidebarCol] [class*=root][class*=collapsed] [class*=logoRow] [class*=toggle]:hover [class*=panelIcon]{display:none}body[data-dsh-maid-atelier] [class*=sidebarCol] [class*=root][class*=collapsed] [class*=logoRow] [class*=toggle]:hover [class*=railMark]{display:inline-flex}body[data-dsh-maid-atelier] [class*=sidebarCol] [class*=root][class*=collapsed] [class*=logoRow] [class*=toggle]:hover{background:0 0}}body[data-dsh-maid-atelier] button[class*=newSession]{box-sizing:border-box;color:#152246;border-style:solid;border-width:0 40px;border-image-source:var(--maid-new-session-art);letter-spacing:.01em;min-height:58px;box-shadow:none;filter:drop-shadow(0 5px 9px #02081c38);background:0 0;border-image-slice:0 105 fill;border-image-width:0 40px;border-image-repeat:stretch;border-radius:0;margin-block:4px 8px;font-family:Georgia,Times New Roman,serif;font-size:16px;font-weight:600;transition:filter .15s,transform .15s}html[data-platform=darwin] body[data-dsh-maid-atelier] [data-slot=sidebar]>[class*=root]:not([class*=collapsed]) button[class*=newSession]{background:0 0}body[data-dsh-maid-atelier] button[class*=newSession]:hover{filter:brightness(1.06)drop-shadow(0 7px 12px #02081c47);transform:translateY(-1px)}body[data-dsh-maid-atelier] [data-slot=\"sidebar.session.action\"]>button:has(>svg[data-icon^=dsw-icon-upload-outline-]){corner-shape:round;color:#f3dba8;background:linear-gradient(145deg,#455c88,#17294c 68%,#101d38);border:1px solid #c9aa73;border-radius:50%;align-self:center;box-shadow:inset 0 0 0 2px #1c2d4d,inset 0 0 0 3px #82765f,0 2px 5px #060e264d;&:hover,&:focus-visible{color:#fff3d9;background:linear-gradient(145deg,#526e9d,#23385d 68%,#172746);border-color:#ffe1a5}&:focus-visible{outline-offset:2px;outline:2px solid #ffe1a5}}body[data-dsh-maid-atelier] button[class*=newSession] svg{color:#24345c;stroke-width:1.8px}body[data-dsh-maid-atelier] button[class*=newSession] [class*=newSessionContent]{width:100%}body[data-dsh-maid-atelier] button[class*=newSession]:hover [class*=newSessionLabelMask],body[data-dsh-maid-atelier] button[class*=newSession]:focus-visible [class*=newSessionLabelMask]{-webkit-mask-image:none;mask-image:none}body[data-dsh-maid-atelier] button[class*=newSession] [class*=newSessionShortcut]{color:#5a6789;max-width:0;font-family:var(--dsw-font-family,system-ui, sans-serif);white-space:nowrap;font-size:12px;transition:max-width .18s,margin-inline-start .18s,opacity .15s;overflow:hidden}body[data-dsh-maid-atelier] button[class*=newSession] [class*=newSessionShortcut] span,body[data-dsh-maid-atelier] button[class*=newSession] [class*=newSessionShortcut] kbd{color:inherit;font:inherit}body[data-dsh-maid-atelier] button[class*=newSession]:hover [class*=newSessionShortcut],body[data-dsh-maid-atelier] button[class*=newSession]:focus-visible [class*=newSessionShortcut]{max-width:10em;margin-inline-start:8px}html[data-windows-titlebar] body[data-dsh-maid-atelier] [data-sidebar-collapsed] [class*=sidebarCol] [class*=root][class*=collapsed] :is([class*=logoRow] button[class*=toggle],button[class*=newSession]){border-radius:var(--maid-caption-control-radius);corner-shape:round;width:28px;min-width:28px;height:28px;min-height:28px;box-shadow:none;filter:none;color:var(--dsw-alias-label-secondary);background:0 0;border:0;border-image:;margin:0;padding:0;transform:none}html[data-windows-titlebar] body[data-dsh-maid-atelier] [data-sidebar-collapsed] [class*=sidebarCol] [class*=root][class*=collapsed] :is([class*=logoRow] button[class*=toggle],button[class*=newSession]) svg{color:inherit;filter:none}html[data-windows-titlebar] body[data-dsh-maid-atelier] [data-sidebar-collapsed] [class*=sidebarCol] [class*=root][class*=collapsed] :is([class*=logoRow] button[class*=toggle],button[class*=newSession]):hover,html[data-windows-titlebar] body[data-dsh-maid-atelier] [data-sidebar-collapsed] [class*=sidebarCol] [class*=root][class*=collapsed] :is([class*=logoRow] button[class*=toggle],button[class*=newSession]):focus-visible{background:var(--maid-caption-hover);color:var(--maid-caption-ink-hover);filter:none;transform:none}html[data-windows-titlebar] body[data-dsh-maid-atelier]{--maid-caption-control-radius:6px;--maid-caption-ink:#d7def0;--maid-caption-ink-hover:#fff4d9;--maid-caption-hover:#fffcf31f}html[data-windows-titlebar] body[data-dsh-maid-atelier]>[data-windows-menu]{--dsw-alias-label-secondary:var(--maid-caption-ink);--dsw-alias-label-primary:var(--maid-caption-ink-hover);--dsw-alias-interactive-bg-hover:var(--maid-caption-hover)}html[data-windows-titlebar] body[data-dsh-maid-atelier]>span[style*=--dsw-specific-sidebar-fill][style*=--dsw-alias-label-primary]{--dsw-alias-label-primary:var(--maid-caption-ink-hover)}html[data-windows-titlebar] body[data-dsh-maid-atelier] [class*=sidebarCol] [class*=root]:not([class*=collapsed])>[class*=logoRow]>button[class*=toggle]{border-radius:var(--maid-caption-control-radius);corner-shape:round}html[data-windows-titlebar] body[data-dsh-maid-atelier] [class*=sidebarCol] [class*=root]:not([class*=collapsed])>[class*=logoRow]>button[class*=toggle]:hover,html[data-windows-titlebar] body[data-dsh-maid-atelier] [class*=sidebarCol] [class*=root]:not([class*=collapsed])>[class*=logoRow]>button[class*=toggle]:focus-visible{background:var(--maid-caption-hover);color:var(--maid-caption-ink-hover)}html[data-windows-titlebar] body[data-dsh-maid-atelier] [class*=centerCol]{border-radius:0}body[data-dsh-maid-atelier] [data-maid-sidebar-footer]{box-sizing:border-box;isolation:auto;min-height:calc(var(--maid-sidebar-swag-height) + 82px);padding:calc(var(--maid-sidebar-swag-height) + 2px) 18px 22px;box-shadow:none;background:0 0;border:0;flex:none;position:relative}body[data-dsh-maid-atelier] [data-maid-sidebar-footer]:before{content:\"\";top:0;left:calc((100% - var(--maid-sidebar-width)) / 2 + 9.4px);width:calc((var(--maid-sidebar-width) - 18.8px) * 1200 / 1144);z-index:0;height:var(--maid-sidebar-swag-height);background:var(--maid-sidebar-swag-art) left top / 100% 100% no-repeat;clip-path:inset(0 4.66667% 0 0);pointer-events:none;filter:brightness(1.1)saturate(1.04)contrast(1.04)drop-shadow(0 4px 9px #02081c42);position:absolute}html[data-maid-sidebar-lace=off] body[data-dsh-maid-atelier] [data-maid-sidebar-footer]:before{content:none}body[data-dsh-maid-atelier] [data-maid-sidebar-footer] [data-slot=sidebar\\.settings] button[aria-haspopup=dialog][data-maid-settings-trigger]{z-index:1;color:#f2dfba;border-style:solid;border-width:0;border-image-source:var(--maid-settings-frame-art);letter-spacing:.02em;width:100%;min-height:50px;box-shadow:none;filter:drop-shadow(0 4px 10px #02081c42);background:0 0;border-image-slice:0 110 fill;border-image-width:0 2em;border-image-repeat:stretch;border-radius:0;padding-inline:2em;font-family:Georgia,Times New Roman,serif;transition:color .15s,filter .15s,transform .15s;position:relative}body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-maid-sidebar-footer] [data-slot=sidebar\\.settings] button[aria-haspopup=dialog][data-maid-settings-trigger]{flex:1 1 0;justify-content:center;gap:.5em;width:auto;margin-inline:0;position:relative}body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-maid-sidebar-footer] [data-slot=sidebar\\.settings] button[aria-haspopup=dialog][data-maid-settings-trigger] [data-slot=settings\\.trigger]{line-height:normal}body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-maid-sidebar-footer] [data-slot=sidebar\\.settings]>[data-maid-settings-launcher-row]>button[data-phase],body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-maid-sidebar-footer] [data-slot=sidebar\\.settings]>[data-maid-settings-launcher-row]>[role=status]:not(maid-specificity-pad){box-sizing:border-box;color:#f2d59b;background:linear-gradient(145deg,#4b65a6bd,#071234f0);border:1px solid #e1bf7cc2;border-radius:10px;flex:0 96px;grid-template-columns:14px minmax(0,1fr);min-width:72px;max-width:96px;height:36px;padding-inline:8px;box-shadow:inset 0 0 0 2px #050f2dad,0 3px 9px #0107183d}body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-maid-sidebar-footer] [data-slot=sidebar\\.settings]>[data-maid-settings-launcher-row]>button[data-phase]>span[aria-hidden=true]+span,body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-maid-sidebar-footer] [data-slot=sidebar\\.settings]>[data-maid-settings-launcher-row]>[role=status]:not(maid-specificity-pad)>span[aria-hidden=true]+span{min-width:0;overflow:hidden}body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-maid-sidebar-footer] [data-slot=sidebar\\.settings]>[data-maid-settings-launcher-row]>button[data-phase]>span[aria-hidden=true]+span>span,body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-maid-sidebar-footer] [data-slot=sidebar\\.settings]>[data-maid-settings-launcher-row]>[role=status]:not(maid-specificity-pad)>span[aria-hidden=true]+span>span{text-overflow:ellipsis;max-width:100%;overflow:hidden}body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-maid-sidebar-footer] [data-slot=sidebar\\.settings]>[data-maid-settings-launcher-row]>button[data-phase]:hover,body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-maid-sidebar-footer] [data-slot=sidebar\\.settings]>[data-maid-settings-launcher-row]>button[data-phase]:focus-visible{color:#fff1ce;outline-offset:2px;background:linear-gradient(145deg,#6281cdd1,#0b1b46fa);border-color:#f4daa4f0;outline:2px solid #f4daa4b8}body[data-dsh-maid-atelier]:not([data-maid-sidebar-size=rail]) [data-maid-sidebar-footer] [data-slot=sidebar\\.settings]>[data-maid-settings-launcher-row]>[role=status]{color:#c8e4c7;background:linear-gradient(145deg,#336962c7,#072730f0);border-color:#a7d3a7b8}body[data-dsh-maid-atelier] [data-maid-sidebar-footer] [data-slot=sidebar\\.settings] button[aria-haspopup=dialog][data-maid-settings-trigger]:before{content:none}body[data-dsh-maid-atelier] [data-maid-sidebar-footer] [data-slot=sidebar\\.settings] button[aria-haspopup=dialog][data-maid-settings-trigger]:hover,body[data-dsh-maid-atelier] [data-maid-sidebar-footer] [data-slot=sidebar\\.settings] button[aria-haspopup=dialog][data-maid-settings-trigger]:focus-visible{color:#fff8e8;filter:brightness(1.1)drop-shadow(0 5px 12px #02081c4d);background:0 0;outline:none;transform:translateY(-1px)}body[data-dsh-maid-atelier] [data-maid-sidebar-footer] [data-slot=sidebar\\.settings] button[aria-haspopup=dialog][data-maid-settings-trigger] svg{color:#e8c77f;filter:drop-shadow(0 1px 2px #0207189e)}body[data-dsh-maid-atelier] [data-maid-sidebar-footer] [data-slot=settings\\.launcher] button[data-collapsed][aria-haspopup=menu]{box-sizing:border-box;color:#f2dfba;background:linear-gradient(145deg,#2c4484bd,#08173beb);border:1px solid #e1bf7c94;border-radius:12px;min-width:0;min-height:42px;box-shadow:inset 0 0 0 2px #050f2da3}body[data-dsh-maid-atelier] [data-maid-sidebar-footer] [data-slot=settings\\.launcher] button[data-collapsed][aria-haspopup=menu]:hover,body[data-dsh-maid-atelier] [data-maid-sidebar-footer] [data-slot=settings\\.launcher] button[data-collapsed][aria-haspopup=menu]:focus-visible,body[data-dsh-maid-atelier] [data-maid-sidebar-footer] [data-slot=settings\\.launcher] button[data-collapsed][aria-haspopup=menu][aria-expanded=true]{color:#fff8e8;background:linear-gradient(145deg,#5b77bcb8,#0d1f4cf5);border-color:#f4daa4eb}body[data-dsh-maid-atelier] [data-maid-sidebar-footer] [data-slot=settings\\.launcher] button[data-collapsed=true][aria-haspopup=menu]{corner-shape:round;border-radius:50%;width:36px;height:36px;min-height:36px;padding:0}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] button[class*=newSession],body[data-dsh-maid-atelier][data-maid-sidebar-size=narrow] button[class*=newSession]{border-width:0 32px;letter-spacing:0;border-image-width:0 32px;padding-inline:0;font-size:14px}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] button[class*=newSession]{corner-shape:round;color:#ebd29e;filter:drop-shadow(0 3px 7px #01071842);background:linear-gradient(145deg,#4d67a966,#071234c7);border:1px solid #e1cfaab8;border-image:;border-radius:50%;align-self:center;width:38px;min-width:38px;min-height:38px;margin:6px 0 10px;padding:0;box-shadow:inset 0 0 0 2px #050f2db3}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] button[class*=newSession] svg{color:#efd7a1;stroke-width:1.9px;filter:drop-shadow(0 1px 2px #0107187a)}body[data-dsh-maid-atelier][data-maid-shell=foreign] [data-slot=sidebar]>[class*=root][class*=collapsed]>[class*=logoRow]{min-height:0;box-shadow:none;background:0 0;border:0;border-radius:0;margin:0;padding:0}body[data-dsh-maid-atelier][data-maid-shell=foreign] [data-slot=sidebar]>[class*=root][class*=collapsed]>[class*=logoRow] [class*=toggle]{color:#ebd29e}body[data-dsh-maid-atelier][data-maid-shell=foreign] [data-slot=sidebar]>[class*=root][class*=collapsed] button[class*=newSession]{corner-shape:round;color:#ebd29e;filter:drop-shadow(0 3px 7px #01071842);background:linear-gradient(145deg,#4d67a966,#071234c7);border:1px solid #e1cfaab8;border-image:;border-radius:50%;align-self:center;width:38px;min-width:38px;height:38px;min-height:38px;margin:6px 0 10px;padding:0;box-shadow:inset 0 0 0 2px #050f2db3}body[data-dsh-maid-atelier][data-maid-shell=foreign] [data-slot=sidebar]>[class*=root][class*=collapsed] button[class*=newSession] svg{color:#efd7a1}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [class*=iconButton]:not([class*=toggle]):not([role=dialog] *),body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [class*=searchButton]:not([class*=toggle]):not([role=dialog] *){corner-shape:round;color:#dfbf7c;background:0 0;border:1px solid #0000;border-radius:50%;width:38px;min-width:38px;height:38px;margin-inline:0}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [class*=iconButton]:not([class*=toggle]):not([role=dialog] *):hover,body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [class*=iconButton]:not([class*=toggle]):not([role=dialog] *):focus-visible,body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [class*=searchButton]:not([class*=toggle]):not([role=dialog] *):hover,body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [class*=searchButton]:not([class*=toggle]):not([role=dialog] *):focus-visible{color:#fff1ce;background:#5775be47;border-color:#e1bf7cad;outline:none}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [data-maid-sidebar-footer]{min-height:54px;padding:5px 5px max(12px, env(safe-area-inset-bottom,0px));box-shadow:none;background:0 0;flex-direction:column;flex-basis:auto;justify-content:center;align-items:center;gap:2px;display:flex}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [data-maid-sidebar-footer]:before{display:none}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [data-maid-sidebar-footer] [data-slot=sidebar\\.settings] button[aria-haspopup=dialog][data-maid-settings-trigger]{corner-shape:round;background:linear-gradient(145deg,#4d67a97a,#071234d1);border:1px solid #e1bf7cc2;border-image:;border-radius:50%;width:38px;min-width:38px;min-height:38px;margin:0;padding:0;box-shadow:inset 0 0 0 2px #050f2dc2,0 3px 9px #0107183d}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [data-maid-sidebar-footer] [data-slot=sidebar\\.settings] button[aria-haspopup=dialog][data-maid-settings-trigger]:before{display:none}body[data-dsh-maid-atelier][data-maid-cordis-panel-open] [class*=sidebarCol]>div>[data-maid-cordis-carrier]{z-index:40}body[data-dsh-maid-atelier] [data-slot=\"sidebar.footer.action\"]>[data-slot-item]>[data-maid-badge-carrier]{width:100%;margin-top:0}body[data-dsh-maid-atelier] [class*=sidebarCol],body[data-dsh-maid-atelier][data-maid-shell=foreign] [data-slot=sidebar]>[class*=root]:not([class*=collapsed]),body[data-dsh-maid-atelier] [data-slot=conversation\\.header]>header,body[data-dsh-maid-atelier]:not([data-maid-panel-page]) [data-shell-leading],body[data-dsh-maid-atelier] [data-slot=\"sidebar.footer.action\"]{--dsw-alias-bg-base:#050e2bf5;--dsw-alias-bg-layer-1:#102456f0;--dsw-alias-bg-layer-2:#0b1942f7;--dsw-alias-bg-layer-3:#182850fa;--dsw-alias-bg-overlay:#0d193bfa;--dsw-alias-button-elevated-fill:#20315b;--dsw-alias-button-floating-fill:#182850;--dsw-alias-button-floating-hover:#293f78;--dsw-specific-input-major:#121f43;--dsw-alias-brand-primary:#9bb0e1;--dsw-alias-brand-text:#e7ecf7;--dsw-alias-menu-group-header-fill:#182850;--dsw-alias-label-primary-dimmed:#e7ecf7;--dsw-alias-label-primary-inverted:#091333;--dsw-alias-menu-icon:#d5dff3;--dsw-alias-button-contrast-fill:#e7ecf7;--dsw-alias-button-ghost-active-fill:#293f78;--dsw-alias-button-ghost-active-hover:#354d88;--dsw-alias-button-ghost-active-border:#96a6c9;--dsw-alias-button-primary-dimmed:#293f78;--dsw-alias-state-success-primary:#79cca4;--dsw-alias-state-success-secondary:#79cca4;--dsw-alias-state-success-tertiary:#123e30;--dsw-alias-state-warn-primary:#f0cf8c;--dsw-alias-state-warn-secondary:#f0cf8c;--dsw-alias-state-warn-label:#f0cf8c;--dsw-alias-state-warn-tertiary:#45371b;--dsw-alias-state-business-tertiary:#293d73;--dsw-alias-label-primary-foreground:#091333;--dsw-alias-button-info-fill:#9bb0e1;--dsw-alias-button-info-hover:#b7c6e8;--dsw-alias-button-primary-fill:#9bb0e1;--dsw-alias-button-primary-hover:#b7c6e8;--dsw-alias-state-business-primary:#9bb0e1;--dsw-alias-state-error-primary:#ff8e98;--dsw-alias-state-error-secondary:#ff8e98;--dsw-alias-link:#b7c6e8;--dsw-alias-label-dimmed:#7f90b4;--dsw-alias-markdown-tag:#293f78;--dsw-alias-bg-module-platform:#20315b;--dsw-alias-interactive-bg-hover-solid:#293f78;--dsw-specific-selector:#20315b;--dsw-specific-menu:var(--dsw-alias-bg-layer-3);--dsw-alias-label-primary:#f8f3e8;--dsw-alias-label-primary-bluish:#d5dff3;--dsw-alias-label-secondary:#d7def0;--dsw-alias-label-tertiary:#b5c1dd;--dsw-alias-label-caption:#96a8ce;--dsw-alias-border-l1:#e1cfaa33;--dsw-alias-border-l2:#e1cfaa52;--dsw-alias-interactive-bg-hover:#fffcf31a;--dsw-alias-interactive-bg-active:#c5a4684d;color:var(--dsw-alias-label-primary)}body[data-dsh-maid-atelier] [data-cordis-badge]{color:#f4e3bf;background:linear-gradient(145deg,#2c4484bd,#08173beb);border:1px solid #e1bf7c94;min-height:49px;box-shadow:inset 0 0 0 2px #050f2da3,0 4px 11px #0107183d}body[data-dsh-maid-atelier] [data-cordis-badge]:hover,body[data-dsh-maid-atelier] [data-cordis-badge]:focus-visible,body[data-dsh-maid-atelier] [data-cordis-badge][data-active]{color:#fff8e8;background:linear-gradient(145deg,#5b77bcb8,#0d1f4cf5);border-color:#f4daa4eb;outline:none}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [data-cordis-badge]{box-sizing:border-box;corner-shape:round;border-radius:50%;width:36px;min-width:36px;height:36px;min-height:36px;padding:0}body[data-dsh-maid-atelier] [data-cordis-panel]{left:calc(var(--maid-sidebar-width) + 12px);width:min(420px, calc(100vw - var(--maid-sidebar-width) - 24px));min-width:min(300px, calc(100vw - var(--maid-sidebar-width) - 24px));--dsw-alias-bg-base:#e6edfaf5;--dsw-alias-label-primary:#17284f;--dsw-alias-label-secondary:#304875;--dsw-alias-label-tertiary:#526789;--dsw-alias-label-caption:#6a7895;--dsw-alias-border-l1:#be9952b8;--dsw-alias-border-l2:#53699e57;--dsw-alias-interactive-bg-hover:#5670ae29;--dsw-alias-state-warn-tertiary:#dab46833;--dsw-alias-state-warn-label:#815c18;color:#17284f;backdrop-filter:blur(16px)saturate(.9);background:linear-gradient(145deg,#eff4fdf7,#cfdcf4f0);border-color:#be9952c7;box-shadow:0 18px 44px #0d1d444d,inset 0 0 0 1px #ffffff85}body[data-dsh-maid-atelier] [data-cordis-panel]>header{background:#e2ebfae0}body[data-dsh-maid-atelier] [data-cordis-row]{background:#f7f9feb8;box-shadow:inset 0 1px #ffffff80}body[data-dsh-maid-atelier] [data-cordis-row][data-cordis-awaiting]{border-color:#be9952b8;box-shadow:inset 0 0 0 1px #fff8e275,0 4px 12px #1f34631a}body[data-dsh-maid-atelier] [data-cordis-panel] [data-cordis-approve],body[data-dsh-maid-atelier] [data-cordis-panel] [data-cordis-approve-plugin],body[data-dsh-maid-atelier] [data-cordis-panel] [data-cordis-decline]{color:#334d7d;background:#eff4fdd1;border:1px solid #5b70a657}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-cordis-panel]{--dsw-alias-bg-base:#0a1636f5;--dsw-alias-label-primary:#f3e8cf;--dsw-alias-label-secondary:#d6def1;--dsw-alias-label-tertiary:#afbddc;--dsw-alias-label-caption:#95a6cb;--dsw-alias-border-l1:#d3b477ad;--dsw-alias-border-l2:#8fa3d352;--dsw-alias-interactive-bg-hover:#97abda29;--dsw-alias-state-warn-tertiary:#d3a4482e;--dsw-alias-state-warn-label:#f0cf8c;color:#f3e8cf;background:linear-gradient(145deg,#132652f7,#071333f5);border-color:#d3b477b3;box-shadow:0 20px 48px #0000006b,inset 0 0 0 1px #ffffff14}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-cordis-panel]>header{background:#10224be6}body[data-dsh-maid-atelier] [data-sidebar-right-panel=fullscreen][data-sidebar-right-open]{background:#ebf0fa}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-sidebar-right-panel=fullscreen][data-sidebar-right-open]{background:#182850}body[data-dsh-maid-atelier] [data-rightbar-col],body[data-dsh-maid-atelier] [data-sidebar-right-panel]:not([data-sidebar-right-panel=fullscreen])[data-sidebar-right-open]{background:#ebf0fa}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-rightbar-col],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-sidebar-right-panel]:not([data-sidebar-right-panel=fullscreen])[data-sidebar-right-open]{background:#182850}body[data-dsh-maid-atelier] [data-sidebar-right-panel] [data-dockkit-pane],body[data-dsh-maid-atelier] [data-sidebar-right-panel] [data-dockkit-empty],body[data-dsh-maid-atelier] [data-sidebar-right-panel] [data-dockkit-float]{--dsw-alias-bg-base:#ebf0fa;background:var(--dsw-alias-bg-base)}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-sidebar-right-panel] [data-dockkit-pane],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-sidebar-right-panel] [data-dockkit-empty],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-sidebar-right-panel] [data-dockkit-float]{--dsw-alias-bg-base:#182850}body[data-dsh-maid-atelier] [data-plugin-panel]{--dsw-alias-label-primary:#172347;--dsw-alias-label-secondary:#4d5d7f;--dsw-alias-label-tertiary:#52658c;--dsw-alias-label-caption:#55688c}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-plugin-panel]{--dsw-alias-label-primary:#e7ecf7;--dsw-alias-label-secondary:#bdc9e3;--dsw-alias-label-tertiary:#96a6c9;--dsw-alias-label-caption:#8b9bbd}body[data-dsh-maid-atelier] [data-conversation-composer-overlay]>[role=region]{background-color:var(--dsw-alias-bg-layer-1)}body[data-dsh-maid-atelier] [data-conversation-composer-overlay]>[role=region]>table>thead th{background-color:var(--dsw-alias-bg-overlay)}body[data-dsh-maid-atelier] [data-conversation-composer-overlay]>[role=region]+div{background-color:var(--dsw-alias-bg-layer-1);box-shadow:0 0 0 20px var(--dsw-alias-bg-layer-1);clip-path:inset(-8px -20px 0)}body[data-dsh-maid-atelier][data-maid-panel-page] [class*=centerCol]:before{content:\"\";z-index:1;background:var(--maid-reading-surface);backdrop-filter:blur(16px)saturate(.95);pointer-events:none;position:absolute;inset:0}body[data-dsh-maid-atelier][data-maid-panel-page] [data-slot=main]>*{z-index:2;--dsw-alias-bg-base:#f8faff;position:relative}body[data-dsh-maid-atelier][data-ds-dark-theme][data-maid-panel-page] [data-slot=main]>*{--dsw-alias-bg-base:#0d193b}body[data-dsh-maid-atelier][data-maid-panel-page] [data-slot=main] [data-slot]>*{z-index:2;position:relative}body[data-dsh-maid-atelier][data-maid-panel-page] [data-dsh-market-plugins-tab=true]:not([data-dsh-market-fullscreen=true]){--dshm-sticky-bg:transparent;--dshm-stuck-bg:#f9fbff}body[data-dsh-maid-atelier][data-ds-dark-theme][data-maid-panel-page] [data-dsh-market-plugins-tab=true]:not([data-dsh-market-fullscreen=true]){--dshm-stuck-bg:#0a122a}body[data-dsh-maid-atelier][data-maid-panel-page] [data-dsh-market-plugins-tab=true]:not([data-dsh-market-fullscreen=true]) [data-dshm-stuck=true]{box-shadow:0 0 0 100vmax var(--dshm-stuck-bg);clip-path:inset(0 -100vmax)}body[data-dsh-maid-atelier][data-maid-panel-page] [data-slot=main]>* :where(button,[role=button]):disabled{opacity:.55}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-cordis-row]{background:#12244dc7;box-shadow:inset 0 1px #ffffff0f}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-cordis-panel] [data-cordis-approve],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-cordis-panel] [data-cordis-approve-plugin],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-cordis-panel] [data-cordis-decline]{color:#d6def1;background:#1d3363d1;border-color:#8fa3d357}body[data-dsh-maid-atelier] [data-dsh-better-sidebar]{--dsw-specific-sidebar-fill:#e6edfaf5;--dsw-alias-bg-base:#f8fafff5;--dsw-alias-bg-layer-1:#ebf0faeb;--dsw-alias-bg-layer-2:#e0e7f6f0;--dsw-alias-bg-layer-3:#d6dff2f5;--dsw-alias-bg-overlay:#f8fafffa;--dsw-alias-label-primary:#172347;--dsw-alias-label-primary-bluish:#243866;--dsw-alias-label-secondary:#4d5d7f;--dsw-alias-label-tertiary:#6f7c99;--dsw-alias-label-caption:#8a94aa;--dsw-alias-border-l1:#475b912e;--dsw-alias-border-l2-darkmode-thin:#475b9140;--dsw-alias-border-l2:#475b914d;--dsw-alias-border-l3:#c5a468a3;--dsw-alias-brand-primary:#526aa8;--dsw-alias-brand-text:#172347;--dsw-alias-button-elevated-fill:#fffdf8e6;--dsw-alias-button-floating-fill:#fffdf8f0;--dsw-alias-button-floating-hover:#ece6d8;--dsw-alias-button-info-fill:#536eae;--dsw-alias-button-info-hover:#405a99;--dsw-alias-interactive-bg-active:#c5a4683d;--dsw-alias-interactive-bg-hover:#677eb71f;--dsw-alias-interactive-bg-hover-solid:#e2e8f5;--dsw-alias-state-business-primary:#536eae;--dsw-alias-state-business-tertiary:#e1e7f5;--dsw-alias-state-warn-tertiary:#dab46833;--dsw-alias-state-warn-label:#815c18;--dsw-specific-input-major:#fffdf8db;--dsw-specific-selector:#e2e8f6e6;color:#172347}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-dsh-better-sidebar]{--dsw-specific-sidebar-fill:#0a1636f5;--dsw-alias-bg-base:#0d193bf5;--dsw-alias-bg-layer-1:#121f43f0;--dsw-alias-bg-layer-2:#182850f2;--dsw-alias-bg-layer-3:#20315bf5;--dsw-alias-bg-overlay:#0d193bfa;--dsw-alias-label-primary:#e7ecf7;--dsw-alias-label-primary-bluish:#d5dff3;--dsw-alias-label-secondary:#bdc9e3;--dsw-alias-label-tertiary:#96a6c9;--dsw-alias-label-caption:#7f90b4;--dsw-alias-border-l1:#97a9d833;--dsw-alias-border-l2-darkmode-thin:#97a9d84d;--dsw-alias-border-l2:#97a9d857;--dsw-alias-border-l3:#d3b477a8;--dsw-alias-brand-primary:#9bb0e1;--dsw-alias-brand-text:#e7ecf7;--dsw-alias-button-elevated-fill:#1c2c54f0;--dsw-alias-button-floating-fill:#1f315cf5;--dsw-alias-button-floating-hover:#354d88;--dsw-alias-button-info-fill:#8ca4dc;--dsw-alias-button-info-hover:#a3b7e5;--dsw-alias-interactive-bg-active:#d3b4773d;--dsw-alias-interactive-bg-hover:#a4b7e524;--dsw-alias-interactive-bg-hover-solid:#293f78;--dsw-alias-state-business-primary:#9bb0e1;--dsw-alias-state-business-tertiary:#293d73;--dsw-alias-state-warn-tertiary:#d3a4482e;--dsw-alias-state-warn-label:#f0cf8c;--dsw-specific-input-major:#111e42e6;--dsw-specific-selector:#2d406feb;color:#e7ecf7}body[data-dsh-maid-atelier] [data-slot=sidebar] [class*=sectionHeader]:not(:where(dialog *,[role=dialog]:not([data-slot=sidebar]>*) *,[role=alertdialog] *,[role=menu] *,[data-menu-material] *)){color:#d9bd83;letter-spacing:.025em;text-shadow:0 1px 2px #0207189e}body[data-dsh-maid-atelier] [data-slot=sidebar] [class*=sectionHeader]:not(:where(dialog *,[role=dialog]:not([data-slot=sidebar]>*) *,[role=alertdialog] *,[role=menu] *,[data-menu-material] *)) [class*=sectionLabel]{color:#d9bd83;font-size:15px;font-weight:500}body[data-dsh-maid-atelier] [data-slot=sidebar] [class*=sectionHeader]:not(:where(dialog *,[role=dialog]:not([data-slot=sidebar]>*) *,[role=alertdialog] *,[role=menu] *,[data-menu-material] *)) [class*=iconButton]{color:#d9bd83;background:0 0;border:1px solid #0000;transition:color .15s,border-color .15s,background .15s;position:relative}body[data-dsh-maid-atelier] [data-slot=sidebar] [class*=sectionHeader]:not(:where(dialog *,[role=dialog]:not([data-slot=sidebar]>*) *,[role=alertdialog] *,[role=menu] *,[data-menu-material] *)) [class*=iconButton]:hover,body[data-dsh-maid-atelier] [data-slot=sidebar] [class*=sectionHeader]:not(:where(dialog *,[role=dialog]:not([data-slot=sidebar]>*) *,[role=alertdialog] *,[role=menu] *,[data-menu-material] *)) [class*=iconButton]:focus-visible{color:#fff1cf;background:#5b77bc33;border-color:#e1bf7c8f;outline:none;box-shadow:inset 0 0 0 2px #0712328a}body[data-dsh-maid-atelier] [data-slot=sidebar] [class*=sectionHeader]:not(:where(dialog *,[role=dialog]:not([data-slot=sidebar]>*) *,[role=alertdialog] *,[role=menu] *,[data-menu-material] *)) [class*=iconButton] svg{color:inherit;filter:drop-shadow(0 1px 2px #020718ad)}body[data-dsh-maid-atelier] [class*=sidebarCol] [data-maid-search-expanded-header]{height:46px;overflow:visible}body[data-dsh-maid-atelier] [class*=sidebarCol] [data-maid-search-input-box]{color:#d8bc80;background:linear-gradient(#07143780,#09193f52);border:1px solid #e1bf7cb8;height:42px;margin:0 2px;padding-inline:14px;transition:border-color .15s,background .15s,box-shadow .15s;box-shadow:inset 0 0 0 1px #06102cb3,0 3px 9px #02071824}body[data-dsh-maid-atelier] [class*=sidebarCol] [data-maid-search-input-box]:focus-within{background:linear-gradient(#112755ad,#08173b85);border-color:#f4daa4f0;box-shadow:inset 0 0 0 1px #06102cb8,0 0 0 2px #e1bf7c1f,0 4px 12px #02071833}body[data-dsh-maid-atelier] [data-slot=sidebar] [class*=searchInput]:not(:where(dialog *,[role=dialog]:not([data-slot=sidebar]>*) *,[role=alertdialog] *,[role=menu] *,[data-menu-material] *)){color:#f8f3e8}body[data-dsh-maid-atelier] [data-slot=sidebar] [class*=searchInput]:not(:where(dialog *,[role=dialog]:not([data-slot=sidebar]>*) *,[role=alertdialog] *,[role=menu] *,[data-menu-material] *))::placeholder{color:#aeb9d3;opacity:1}body[data-dsh-maid-atelier] [class*=sidebarCol] [class*=searchButton],body[data-dsh-maid-atelier] [class*=sidebarCol] [class*=clearButton]{color:#d8bc80}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [class*=sectionHeader],body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [data-maid-search-button-box]{justify-content:center}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol]{--maid-rail-control-size:36px}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] :is([class*=logoRow] [class*=toggle],button[class*=newSession],[class*=sectionHeader] [class*=iconButton],[class*=search] [class*=searchButton],[data-maid-sidebar-footer] [data-slot=sidebar\\.settings] button[aria-haspopup=dialog][data-maid-settings-trigger]){box-sizing:border-box;width:var(--maid-rail-control-size);min-width:var(--maid-rail-control-size);height:var(--maid-rail-control-size);min-height:var(--maid-rail-control-size);flex:0 0 var(--maid-rail-control-size);corner-shape:round;color:#ebd29e;filter:none;background:linear-gradient(145deg,#4d67a97a,#071234d1);border:1px solid #e1bf7cc2;border-image:;border-radius:50%;margin-inline:0;padding:0;transition:color .15s,border-color .15s,background .15s,box-shadow .15s;overflow:visible;transform:none;box-shadow:inset 0 0 0 2px #050f2dc2,0 3px 9px #0107183d}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] :is([class*=logoRow] [class*=toggle],button[class*=newSession],[class*=sectionHeader] [class*=iconButton],[class*=search] [class*=searchButton],[data-maid-sidebar-footer] [data-slot=sidebar\\.settings] button[aria-haspopup=dialog][data-maid-settings-trigger]):hover,body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] :is([class*=logoRow] [class*=toggle],button[class*=newSession],[class*=sectionHeader] [class*=iconButton],[class*=search] [class*=searchButton],[data-maid-sidebar-footer] [data-slot=sidebar\\.settings] button[aria-haspopup=dialog][data-maid-settings-trigger]):focus-visible{color:#fff1ce;filter:none;background:linear-gradient(145deg,#6281cd94,#0b1b46e6);border-color:#f4daa4f0;outline:none;transform:none;box-shadow:inset 0 0 0 2px #050f2db3,0 0 0 2px #e1bf7c1f,0 4px 11px #0107184d}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [class*=logoRow],body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [class*=sectionHeader],body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [data-maid-search-button-box],body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [class*=regionArea]{overflow:visible}body[data-dsh-maid-atelier][data-maid-sidebar-size=rail] [class*=sidebarCol] [data-maid-search-button-box]{box-shadow:none;background:0 0;border:0}@media (width<=700px){body[data-dsh-maid-atelier] [data-question-key],body[data-dsh-maid-atelier] [data-plan-review-key]{padding:6px 10px 10px!important}body[data-dsh-maid-atelier] [data-question-key]>section,body[data-dsh-maid-atelier] [data-plan-review-key]>section{max-height:min(calc(var(--maid-vv-height,100dvh) - 96px), 520px)!important}body[data-dsh-maid-atelier] [data-question-key]>section>footer:not([data-maid-specificity-pad]),body[data-dsh-maid-atelier] [data-question-key]>section>div:last-child,body[data-dsh-maid-atelier] [data-plan-review-key]>section>footer:not([data-maid-specificity-pad]),body[data-dsh-maid-atelier] [data-plan-review-key]>section>div:last-child{flex-wrap:wrap!important;align-items:center!important;gap:8px!important;padding:0 10px!important}body[data-dsh-maid-atelier] [data-question-key]>section>footer:not([data-maid-specificity-pad])>:last-child,body[data-dsh-maid-atelier] [data-question-key]>section>div:last-child>:last-child,body[data-dsh-maid-atelier] [data-plan-review-key]>section>footer:not([data-maid-specificity-pad])>:last-child,body[data-dsh-maid-atelier] [data-plan-review-key]>section>div:last-child>:last-child{flex-wrap:wrap!important;flex:100%!important;justify-content:stretch!important;gap:8px!important}body[data-dsh-maid-atelier] [data-question-key]>section>footer:not([data-maid-specificity-pad])>:last-child>button,body[data-dsh-maid-atelier] [data-question-key]>section>div:last-child>:last-child>button,body[data-dsh-maid-atelier] [data-plan-review-key]>section>footer:not([data-maid-specificity-pad])>:last-child>button,body[data-dsh-maid-atelier] [data-plan-review-key]>section>div:last-child>:last-child>button{flex:1 1 0!important;min-height:44px!important}body[data-dsh-maid-atelier] [data-question-key] button[aria-label],body[data-dsh-maid-atelier] [data-plan-review-key] button[aria-label]{min-width:36px!important;min-height:36px!important}body[data-dsh-maid-atelier] [data-question-key] [role=radio],body[data-dsh-maid-atelier] [data-question-key] [role=checkbox],body[data-dsh-maid-atelier] [data-plan-review-key] [role=radio],body[data-dsh-maid-atelier] [data-plan-review-key] [role=checkbox]{min-height:44px!important}@media (pointer:coarse){body[data-dsh-maid-atelier] [data-question-key] button[aria-label],body[data-dsh-maid-atelier] [data-plan-review-key] button[aria-label]{min-width:44px!important;min-height:44px!important}}}@media (pointer:coarse){html[data-maid-keyboard=open] body[data-dsh-maid-atelier]:not([data-maid-conversation-active]) [id=root]{top:var(--maid-vv-top,0px)!important;width:100%!important;height:var(--maid-vv-height,100dvh)!important;overscroll-behavior:none!important;max-height:none!important;position:fixed!important;bottom:auto!important;left:0!important;right:0!important}}html:not([data-platform]) body[data-dsh-maid-atelier] [id=root]>div[data-slot=root]>div[class*=frame][data-sidebar-drawer]{--dsh-frame-leading-clearance:64px}html:not([data-platform]) body[data-dsh-maid-atelier] div[class*=frame][data-sidebar-drawer] [data-shell-leading] button{box-sizing:border-box;corner-shape:round;color:#ebd29e;background:radial-gradient(circle at 50% 24%,#23396f 0%,#10214d 58%,#0a173b 100%);border:1px solid #e2be70b8;border-radius:50%;place-items:center;width:44px;height:44px;padding:0;box-shadow:0 2px 8px #02081c80,inset 0 0 0 1px #fff6e214}html:not([data-platform]) body[data-dsh-maid-atelier] div[class*=frame][data-sidebar-drawer] [data-shell-leading] button:hover,html:not([data-platform]) body[data-dsh-maid-atelier] div[class*=frame][data-sidebar-drawer] [data-shell-leading] button:focus-visible{color:#fff1ce;border-color:#f4daa4eb}html:not([data-platform]) body[data-dsh-maid-atelier] div[class*=frame][data-sidebar-drawer] [data-shell-leading] button svg{width:18px;height:18px}body[data-dsh-maid-atelier] [data-slot=sidebar\\.workspaces] ::-webkit-scrollbar-thumb{corner-shape:round;background-clip:padding-box;border:2px solid #0000;border-radius:8px}body[data-dsh-maid-atelier] [data-maid-workspace-row]{isolation:isolate;height:auto;min-height:var(--maid-workspace-row-height,54px);padding:clamp(1px, calc((var(--maid-workspace-row-height,54px) - 22px) * .1875 + 1px), 7px) 10px clamp(1px, calc((var(--maid-workspace-row-height,54px) - 22px) * .1875 + 1px), 7px);color:#f4ead5;background:0 0;border:0;border-radius:0;padding-inline-start:calc(10px + var(--dsh-workspace-indent,0px));position:relative;overflow:visible}body[data-dsh-maid-atelier] [data-maid-workspace-row]:hover{background:#5b77bc1f}body[data-dsh-maid-atelier] [data-maid-workspace-row]>*{z-index:2;position:relative}body[data-dsh-maid-atelier] [data-maid-workspace-row]>[class*=folder]{width:28px;height:min(calc(var(--maid-workspace-row-height,54px) - 2px), 34px);margin:min(4px, calc((var(--maid-workspace-row-height,54px) - 22px) / 8)) 0 0 -7px;background:var(--maid-workspace-crest-art) center / contain no-repeat;color:#0000;filter:drop-shadow(0 2px 3px #02081c7a);display:inline-flex}body[data-dsh-maid-atelier] [data-maid-workspace-row]>[class*=folder] svg{display:none}body[data-dsh-maid-atelier] [data-maid-workspace-row]:hover>[class*=folder]{display:inline-flex}body[data-dsh-maid-atelier] [data-maid-workspace-row]:hover>[class*=chevron]{display:none}body[data-dsh-maid-atelier] [data-maid-workspace-row] [class*=title]{font-size:15px;font-weight:500;line-height:20px}body[data-dsh-maid-atelier] [data-maid-workspace-row] [class*=meta]{color:#d9bd83;font-size:12px}body[data-dsh-maid-atelier] [data-maid-workspace-row][aria-expanded=true]:not([data-maid-workspace-active]){color:#f6e5c1}body[data-dsh-maid-atelier] [data-maid-workspace-row][data-maid-workspace-active]{isolation:isolate;color:#fff8e8;text-shadow:0 1px 2px #02081c8a;background:0 0}body[data-dsh-maid-atelier] [data-maid-workspace-row][data-maid-workspace-active]>[class*=folder]{width:30px;height:min(calc(var(--maid-workspace-row-height,54px) - 2px), 38px);margin-block-start:0;margin-inline-start:-8px}body[data-dsh-maid-atelier] [data-maid-workspace-row][data-maid-workspace-active] [class*=projectText]{margin-inline-start:-4px}body[data-dsh-maid-atelier] [data-maid-workspace-row][data-maid-workspace-active]:hover{background:0 0}body[data-dsh-maid-atelier] [data-maid-workspace-row]:not([data-maid-workspace-nested])[data-maid-workspace-active]:before{--maid-workspace-ribbon-box:calc(var(--maid-workspace-row-height,54px) * 10 / 9);--maid-workspace-ribbon-overhang:calc((var(--maid-workspace-ribbon-box) - var(--maid-workspace-row-height,54px)) / 2);content:\"\";box-sizing:border-box;inset:calc(-1 * var(--maid-workspace-ribbon-overhang)) 0 calc(-1 * var(--maid-workspace-ribbon-overhang)) -12px;z-index:0;border-style:solid;border-width:0 calc(var(--maid-workspace-ribbon-box) * .6) 0 calc(var(--maid-workspace-ribbon-box) * 7 / 12);border-image-source:var(--maid-workspace-ribbon-art);border-image-slice:0 145 0 140 fill;border-image-width:0 calc(var(--maid-workspace-ribbon-box) * .6) 0 calc(var(--maid-workspace-ribbon-box) * 7 / 12);filter:drop-shadow(0 calc(var(--maid-workspace-ribbon-box) / 12) calc(var(--maid-workspace-ribbon-box) * 2 / 15) #02081c66);pointer-events:none;border-image-repeat:stretch;animation:.44s cubic-bezier(.22,.78,.2,1) both ahFhLW_maidAtelierWorkspaceRibbonEnter,.44s cubic-bezier(.3,1.25,.6,1) both ahFhLW_maidAtelierWorkspaceRibbonSettle;position:absolute}body[data-dsh-maid-atelier] [data-maid-workspace-row]:not([data-maid-workspace-nested])[data-maid-workspace-active]>[class*=folder],body[data-dsh-maid-atelier] [data-maid-workspace-row]:not([data-maid-workspace-nested])[data-maid-workspace-active] [class*=projectText]{animation:.26s cubic-bezier(.2,.74,.22,1) 90ms backwards ahFhLW_maidAtelierWorkspaceRibbonContentEnter}body[data-dsh-maid-atelier] [data-maid-workspace-row][data-maid-workspace-nested]{min-height:40px;padding-block:3px}body[data-dsh-maid-atelier] [data-maid-workspace-row][data-maid-workspace-nested],body[data-dsh-maid-atelier] [data-maid-workspace-row][data-maid-workspace-nested]:hover{box-shadow:none;background:0 0}body[data-dsh-maid-atelier] [data-maid-workspace-row][data-maid-workspace-nested]>[class*=folder]{width:24px;height:28px;margin-block-start:0;margin-inline-start:-5px}body[data-dsh-maid-atelier] [data-maid-workspace-nested] [class*=title]{font-size:14px}body[data-dsh-maid-atelier] [data-maid-workspace-nested]:before{content:\"\";inset:4px 2px 4px calc(8px + var(--dsh-workspace-indent,0px));z-index:0;pointer-events:none;background:linear-gradient(90deg,#3e589438,#1f346a1f);border:1px solid #9db0d657;border-radius:7px;position:absolute}body[data-dsh-maid-atelier] [data-maid-workspace-nested]:hover:before{background:linear-gradient(90deg,#526fae47,#2d47842e);border-color:#becbe98c}body[data-dsh-maid-atelier] [data-maid-workspace-nested][aria-expanded=true]:not([data-maid-workspace-active]):before{content:none}body[data-dsh-maid-atelier] [data-maid-workspace-nested][data-maid-workspace-active]:before{background:linear-gradient(90deg,#526fb8bd,#2b468b9e 72%,#142a5e80);border-color:#e2be70b8;box-shadow:inset 0 1px #fff4d733,inset 0 -1px #07133747,0 3px 9px #02081c4d}body[data-dsh-maid-atelier] [data-maid-workspace-nested][data-maid-workspace-active] [class*=projectText]{margin-inline-start:0}body[data-dsh-maid-atelier] [data-maid-workspace-group]{--maid-thread-axis:calc(16.5px + var(--dsh-workspace-indent,0px));--maid-session-plaque-start:calc(var(--maid-thread-axis) + 8.5px);--maid-thread-idle:repeating-linear-gradient(to bottom, #a38b62 0 2px, transparent 2px 4px);--maid-thread-hover:repeating-linear-gradient(to bottom, #f2d398 0 2px, transparent 2px 4px);--maid-thread-solid:linear-gradient(#e7c582, #e7c582);--maid-thread-through:var(--maid-thread-idle);--maid-thread-in:var(--maid-thread-idle);--maid-thread-tip:repeating-linear-gradient(to right, #a38b62 0 2px, transparent 2px 4px)}body[data-dsh-maid-atelier] [data-maid-workspace-sessions]>[data-maid-before-hover-branch]{--maid-thread-through:var(--maid-thread-hover);--maid-thread-in:var(--maid-thread-hover)}body[data-dsh-maid-atelier] [data-maid-session-branch]:where(:hover,:focus-within){--maid-thread-in:var(--maid-thread-hover);--maid-thread-tip:repeating-linear-gradient(to right, #f2d398 0 2px, transparent 2px 4px)}body[data-dsh-maid-atelier] [data-maid-workspace-sessions]>[data-maid-before-selected-branch]{--maid-thread-through:var(--maid-thread-solid);--maid-thread-in:var(--maid-thread-solid)}body[data-dsh-maid-atelier] [data-maid-workspace-sessions]>[data-maid-selected-branch]{--maid-thread-in:var(--maid-thread-solid);--maid-thread-tip:var(--maid-thread-solid)}body[data-dsh-maid-atelier] [data-maid-workspace-sessions]>:first-child{--maid-thread-start:\"\"}body[data-dsh-maid-atelier] [data-maid-workspace-row]:after{content:var(--maid-thread-start,none);top:calc(50% + min(16px, (var(--maid-workspace-row-height,54px) - 2px) / 2));bottom:0;left:var(--maid-thread-axis);background:var(--maid-thread-through);pointer-events:none;width:1px;position:absolute}body[data-dsh-maid-atelier] [data-maid-workspace-nested]:after{top:calc(50% + 12px)}body[data-dsh-maid-atelier] [data-maid-workspace-active]:after{top:100%}body[data-dsh-maid-atelier] [data-maid-workspace-nested][data-maid-workspace-active]:after{top:calc(100% - 4px)}body[data-dsh-maid-atelier] [data-maid-workspace-sessions]>[role=group]{position:relative}body[data-dsh-maid-atelier] [data-maid-workspace-sessions]>[role=group]:before{content:\"\";top:-2px;bottom:0;left:var(--maid-thread-axis);z-index:0;background:var(--maid-thread-through);pointer-events:none;width:1px;position:absolute}@keyframes ahFhLW_maidAtelierWorkspaceRibbonEnter{0%{opacity:0;clip-path:inset(0 100% 0 0)}to{opacity:1;clip-path:inset(0)}}@keyframes ahFhLW_maidAtelierWorkspaceRibbonSettle{0%{transform:translate(-8px)}to{transform:translate(0)}}@keyframes ahFhLW_maidAtelierWorkspaceRibbonContentEnter{0%{opacity:.32;transform:translate(-4px)}to{opacity:1;transform:none}}body[data-dsh-maid-atelier] [data-maid-session-row]{box-sizing:border-box;width:100%;min-width:0;height:32px;color:#d7c8a8;box-shadow:none;background:0 0;border:0;border-radius:0;padding:0 8px 0 24px;padding-inline-start:calc(24px + var(--dsh-workspace-indent,0px));position:relative}body[data-dsh-maid-atelier] [data-maid-session-row][aria-selected=true]{color:#fff8e8;box-shadow:none;background:0 0}body[data-dsh-maid-atelier] [data-maid-session-row][aria-selected=true] [class*=title]{color:#fffaf0;text-shadow:0 1px 3px #02081cb8}body[data-dsh-maid-atelier] [data-maid-session-row][aria-selected=true] [class*=time]{color:#ead29c}body[data-dsh-maid-atelier] [data-maid-session-row]:hover:not([aria-selected=true]){box-shadow:none;background:#617ab71a}body[data-dsh-maid-atelier] [data-maid-workspace-group] [data-maid-session-row]:hover:not([aria-selected=true]),body[data-dsh-maid-atelier] [data-maid-workspace-group] [data-maid-session-row]:focus-visible:not([aria-selected=true]){isolation:isolate;color:#fff4df;background:0 0}body[data-dsh-maid-atelier] [data-maid-workspace-group] [data-maid-session-row]:hover:not([aria-selected=true]):after,body[data-dsh-maid-atelier] [data-maid-workspace-group] [data-maid-session-row]:focus-visible:not([aria-selected=true]):after{content:\"\";inset:2px 0 2px var(--maid-session-plaque-start);z-index:-1;pointer-events:none;background:#314363;border-radius:3px;position:absolute}body[data-dsh-maid-atelier] [data-maid-session-row]>[class*=slot]{left:calc(6px + var(--dsh-workspace-indent,0px));z-index:2;position:absolute}body[data-dsh-maid-atelier] [data-maid-session-row] span[data-state=ongoing]{color:#e2bd6e;corner-shape:round;filter:drop-shadow(0 0 2px #e7c7809e);background:radial-gradient(circle at 44% 40%,#fffffff5 0 .55px,#0000 .7px),radial-gradient(circle,#a9bce8 0 1.15px,#5e79b9 1.3px 2px,#1a356f 2.15px 3px,#0000 3.15px);border-radius:50%;width:12px!important;height:12px!important}@media (width<=700px){body[data-dsh-maid-atelier] [data-maid-session-row] span[data-state=ongoing] span{animation:none}body[data-dsh-maid-atelier] [data-maid-session-row] span[data-state=ongoing]{will-change:opacity;animation:1.6s ease-in-out infinite ahFhLW_maidAtelierSessionJewelPulse}}@keyframes ahFhLW_maidAtelierSessionJewelPulse{0%,to{opacity:1}50%{opacity:.35}}body[data-dsh-maid-atelier] [data-maid-workspace-group] [data-maid-session-row]:before{content:\"\";top:-2px;bottom:0;left:var(--maid-thread-axis);z-index:1;background:var(--maid-thread-tip) left 0 top calc(50% + 1.5px) / 100% 1px no-repeat, var(--maid-thread-in) left top / 1px calc(50% + 1px) no-repeat, var(--maid-thread-through) left bottom / 1px var(--maid-thread-out-height,calc(50% - 1px)) no-repeat;pointer-events:none;width:8.5px;position:absolute}body[data-dsh-maid-atelier] [data-maid-session-last]:before{--maid-thread-out-height:0px}body[data-dsh-maid-atelier] [class*=searchTree] [data-maid-session-row]:before{content:\"\";pointer-events:none;background:repeating-linear-gradient(90deg,#e0be78c2 0 3px,#0000 3px 5px) 0/100% 1px no-repeat,repeating-linear-gradient(#e0be78c7 0 3px,#0000 3px 7px) 0 0/1px 100% no-repeat;width:10px;position:absolute;inset:0 auto 0 8px}body[data-dsh-maid-atelier] [data-maid-session-row]:not(:last-child):not(:where([data-maid-workspace-group] *)):after{content:\"\";bottom:0;right:8px;left:calc(28px + var(--dsh-workspace-indent,0px));pointer-events:none;background:#b7c4e252;height:1px;position:absolute}body[data-dsh-maid-atelier] [data-maid-session-row]:not([data-maid-session-flat])[aria-selected=true]:after{content:\"\";inset:0 0 0 var(--maid-session-plaque-start,18px);z-index:0;pointer-events:none;background:linear-gradient(90deg,#526fb8bd,#2b468b9e 72%,#142a5e80);border:1px solid #e2be70b8;border-radius:8px;width:auto;height:auto;position:absolute;box-shadow:inset 0 1px #fff4d72e,inset 0 -1px #0713373d}body[data-dsh-maid-atelier] [data-maid-session-row]:not([data-maid-session-flat])[aria-selected=true]>[class*=title],body[data-dsh-maid-atelier] [data-maid-session-row]:not([data-maid-session-flat])[aria-selected=true]>[class*=time],body[data-dsh-maid-atelier] [data-maid-session-row]:not([data-maid-session-flat])[aria-selected=true]>[class*=rowActions],body[data-dsh-maid-atelier] [data-maid-session-row]:not([data-maid-session-flat])[aria-selected=true]>[class*=pinIndicator]{z-index:2;position:relative}body[data-dsh-maid-atelier] [data-maid-session-row] [class*=title]{font-size:13px;font-weight:400}body[data-dsh-maid-atelier] [data-maid-session-row] [class*=time]{color:#c8b891;font-size:12px}body[data-dsh-maid-atelier] [data-maid-session-row][class*=archived]>[class*=title],body[data-dsh-maid-atelier] [data-maid-session-row][class*=archived]>[class*=time]{color:var(--dsw-alias-label-caption);text-shadow:none}body[data-dsh-maid-atelier] [data-maid-session-flat]{box-sizing:border-box;border-radius:7px;height:36px;margin-inline:2px;padding-inline:26px 9px}body[data-dsh-maid-atelier] [data-maid-session-flat]:before{content:none}body[data-dsh-maid-atelier] [data-maid-session-flat]:not(:last-child):after{background:linear-gradient(90deg,#b7c4e242,#b7c4e214);left:26px;right:9px}body[data-dsh-maid-atelier] [data-maid-session-flat][aria-selected=true]{background:linear-gradient(90deg,#526fb8bd,#2b468b9e 72%,#142a5e80);border:1px solid #e2be70b8;box-shadow:inset 0 1px #fff4d733,inset 0 -1px #07133747,0 3px 9px #02081c4d}body[data-dsh-maid-atelier] [data-maid-session-flat][aria-selected=true]:before{content:\"\";corner-shape:round;background:linear-gradient(#fff0c5,#d4a951);border-radius:999px;width:3px;display:block;position:absolute;inset:7px auto 7px 5px;box-shadow:0 0 5px #e7c780b8}body[data-dsh-maid-atelier] [data-maid-session-flat][aria-selected=true]:after{content:none}body[data-dsh-maid-atelier] [data-maid-session-flat]:hover:not([aria-selected=true]){background:linear-gradient(90deg,#617ab729,#617ab70f);border-radius:7px}body[data-dsh-maid-atelier] [data-phase=hero]{--dsh-chat-content-width:clamp(560px, 41vw, 740px);--dsh-composer-card-max-width:calc(var(--dsh-chat-content-width) + 32px)}body[data-dsh-maid-atelier] [class*=headline]:not(:where([data-approval-key] *)){color:var(--maid-ink);letter-spacing:.01em;text-shadow:0 1px #fffc,0 5px 18px #20316029;font-family:Georgia,Times New Roman,serif;font-weight:600}body[data-dsh-maid-atelier] [data-phase=hero] [class*=headline][data-maid-hero-headline]{grid-template-rows:auto auto;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);justify-content:center;align-items:center;gap:13px 9px;min-width:min(560px,72vw);min-height:120px;margin-bottom:24px;font-size:clamp(27px,2vw,36px);line-height:1.16;position:relative;transform:translateY(clamp(-34px,80px - 11.4vh,-2px));display:grid!important}body[data-dsh-maid-atelier] [data-phase=hero] [class*=headline][data-maid-hero-headline]:before{content:\"\";z-index:-1;background:radial-gradient(circle,#d9b76f 0 2px,#0000 2.5px) 0/8px 8px no-repeat,radial-gradient(circle,#d9b76f 0 2px,#0000 2.5px) 100%/8px 8px no-repeat,linear-gradient(90deg,#0000,#c5a468d1 16% 84%,#0000);height:1px;position:absolute;top:34px;left:13%;right:13%}body[data-dsh-maid-atelier] [data-phase=hero] [class*=headline][data-maid-hero-headline]:after{content:\"\";background:linear-gradient(45deg,#0000 42%,#c5a468 43% 57%,#0000 58%) 50%/10px 10px no-repeat,linear-gradient(135deg,#0000 42%,#c5a468 43% 57%,#0000 58%) 50%/10px 10px no-repeat,linear-gradient(90deg,#0000,#c5a468bd 10% 47%,#0000 47% 53%,#c5a468bd 53% 90%,#0000) 50% 3px/100% 1px no-repeat,linear-gradient(90deg,#0000,#e2cfaabd 18% 46%,#0000 46% 54%,#e2cfaabd 54% 82%,#0000) 50% 7px/100% 1px no-repeat;height:12px;position:absolute;bottom:-10px;left:8%;right:8%}body[data-dsh-maid-atelier] [data-phase=hero] [class*=headline][data-maid-hero-headline]>[class*=fishHitbox]{box-sizing:border-box;corner-shape:round;outline-offset:4px;width:70px;height:70px;color:var(--maid-indigo);filter:drop-shadow(0 2px 3px #c5a46842);background:#fffdf8b8;border:1px solid #c5a468eb;border-radius:50%;outline:1px solid #e2cfaac2;grid-area:1/1/auto/-1;justify-self:center;margin:0;padding:15px;inset:auto;box-shadow:0 0 0 8px #fffdf83d,0 5px 16px #21336029,inset 0 0 0 2px #ffffffb8;position:static!important;transform:none!important}body[data-dsh-maid-atelier] [data-phase=hero] [class*=headline][data-maid-hero-headline]>[class*=titleGroup]{grid-area:2/2;align-self:center;display:contents!important}body[data-dsh-maid-atelier] [data-maid-hero-title],body[data-dsh-maid-atelier] [data-phase=hero] [class*=titleGroup]>span:not([data-slot],[class*=previewBadge]){text-align:center;letter-spacing:.012em;grid-area:2/2;align-self:center;font-weight:600;position:static!important}body[data-dsh-maid-atelier] [data-phase=hero] [class*=previewBadge]{color:#526487;background:#fffdf87a;border-color:#c5a4687a;grid-area:2/3;place-self:center start;position:static!important}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=hero] [class*=headline][data-maid-hero-headline]>[class*=fishHitbox]{color:#6f86be;background:#eef2fbc2}body[data-dsh-maid-atelier][data-ds-dark-theme] [class*=headline]:not(:where([data-approval-key] *)){color:#f6eedf;text-shadow:0 2px 5px #03091cd1,0 0 20px #748ecd42}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-maid-hero-title],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=hero] [class*=titleGroup]>span:not([data-slot],[class*=previewBadge]){color:#fffaf0;letter-spacing:.02em;text-shadow:0 1px #040b22f5,0 3px 7px #000000db,0 0 18px #ffebbe3d;font-weight:650}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=hero] [class*=previewBadge]{color:#f0dfba;background:#07123494;border-color:#e2cfaa94;box-shadow:0 2px 7px #00000047}body[data-dsh-maid-atelier][data-ds-dark-theme] [class*=headline] [class*=fish],body[data-dsh-maid-atelier][data-ds-dark-theme] [class*=headline] [class*=fishHitbox]{color:var(--maid-indigo);filter:drop-shadow(0 2px 4px #ffffff6b)}body[data-dsh-maid-atelier] [data-phase=hero] [class*=heroOptions]:has(>[data-slot=\"conversation.hero.options\"]>[data-slot-item]:not(:empty)){corner-shape:round;backdrop-filter:blur(2.5px)saturate(.96);background:#fffdf8d1;border:1px solid #c5a4686b;border-radius:999px;margin-top:-3px;margin-bottom:-3px;padding:2px 9px;box-shadow:0 4px 14px #1326571a}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=hero] [class*=heroOptions]:has(>[data-slot=\"conversation.hero.options\"]>[data-slot-item]:not(:empty)){background:#0d193bbd;border-color:#d6b87e6b;box-shadow:0 4px 14px #02081857}body[data-dsh-maid-atelier] button[class*=workspace][aria-expanded],body[data-dsh-maid-atelier] button[class*=workspace]:hover,body[data-dsh-maid-atelier] button[class*=seat][aria-expanded],body[data-dsh-maid-atelier] button[class*=seat]:hover{background:#fffdf88a}body[data-dsh-maid-atelier][data-ds-dark-theme] button[class*=workspace][aria-expanded],body[data-dsh-maid-atelier][data-ds-dark-theme] button[class*=workspace]:hover,body[data-dsh-maid-atelier][data-ds-dark-theme] button[class*=seat][aria-expanded],body[data-dsh-maid-atelier][data-ds-dark-theme] button[class*=seat]:hover{background:#1e2e57ad}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-seat]{--dsw-alias-bg-base:transparent;background:0 0}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-seat],body[data-dsh-maid-atelier] [data-content-phase=active] [data-composer-seat]{transition:opacity .26s cubic-bezier(.22,.78,.2,1),transform .26s cubic-bezier(.22,.78,.2,1)}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-seat][data-maid-composer-hidden],body[data-dsh-maid-atelier] [data-content-phase=active] [data-composer-seat][data-maid-composer-hidden]{opacity:0;pointer-events:none;transform:translateY(26px)}body[data-dsh-maid-atelier] [data-composer-card]{z-index:21;isolation:isolate;--maid-composer-surface:linear-gradient(180deg, #fffefae0, #f4f7fdc2), var(--dsw-specific-input-major);--maid-composer-shadow:var(--maid-shadow);--maid-composer-backdrop-filter:none;min-height:0;box-shadow:none;background:0 0;border:0;border-radius:34px;padding-top:34px;position:relative;overflow:visible}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card]{max-width:min(100%, max(720px, var(--dsh-composer-card-max-width)))}body[data-dsh-maid-atelier] [data-composer-input]{min-height:0;transition:min-height .52s cubic-bezier(.22,.78,.2,1)}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-input]{min-height:clamp(72px,9vh,118px)}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card]{--maid-composer-surface:linear-gradient(180deg, #fffefa8a, #f1f5fd66), #fffdf82e;--maid-composer-shadow:0 18px 52px #1d305e2e, inset 0 1px #ffffffc2;--maid-composer-backdrop-filter:blur(2.5px) saturate(.94);border-radius:clamp(26px,2vw,34px)}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=hero] [data-composer-card]{--maid-composer-surface:linear-gradient(180deg, #1b2c549e, #0a173a85), #0d193b38;--maid-composer-backdrop-filter:blur(3px) saturate(.88)}body[data-dsh-maid-atelier] [data-menu-material] [data-menu-group]>[data-menu-group-heading]{color:#8a6a36;letter-spacing:.04em}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-menu-material] [data-menu-group]>[data-menu-group-heading]{color:#d1b47e}body[data-dsh-maid-atelier] [data-menu-material] [data-menu-group]+[data-menu-group]{--maid-model-group-rule:#c5a4685c;background:linear-gradient(90deg, transparent, var(--maid-model-group-rule) 18%, var(--maid-model-group-rule) 82%, transparent) top / 100% 1px no-repeat;margin-top:4px;padding-top:4px}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-menu-material] [data-menu-group]+[data-menu-group]{--maid-model-group-rule:#d6b87e47}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card]>[class*=row]{align-items:flex-end;min-height:50px;padding:2px clamp(10px,1vw,18px) 10px}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] button[class*=add]{corner-shape:round;color:#405a99;background:#fffdf8ad;border:1px solid #c5a468b8;border-radius:50%;width:42px;height:42px;box-shadow:0 3px 10px #2536631f}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] [class*=modes] button[class*=trigger]{box-sizing:border-box;corner-shape:round;color:#405a99;background:#fffdf8ad;border:1px solid #c5a468ad;border-radius:50%;justify-content:center;gap:0;width:42px;min-width:42px;height:42px;padding:0;box-shadow:0 3px 10px #2536631f}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] [class*=modes] [class*=triggerLabel],body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] [class*=modes] [class*=chevron]{display:none}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] [class*=trailing] button[class*=trigger]{color:#ad894b;width:auto;min-width:0;max-width:360px;height:38px;box-shadow:none;background:0 0;border:0;padding:0 4px 0 8px}body[data-dsh-maid-atelier] [class*=sidebarCol]>div>[data-maid-sidebar-footer]{z-index:auto}body[data-dsh-maid-atelier][data-maid-settings-in-sidebar] [class*=sidebarCol]>div>:not([data-skin-chrome=sidebar-mascot],[data-skin-chrome=sidebar-corners],[role=tooltip]),body[data-dsh-maid-atelier] [class*=sidebarCol]>div>[data-maid-dialog-root]{z-index:auto!important}body[data-dsh-maid-atelier] [class*=sidebarCol]>div>:not([data-skin-chrome=sidebar-mascot],[data-skin-chrome=sidebar-corners],[role=tooltip])>[data-maid-dialog-carrier]{opacity:1!important;transition:none!important;animation:none!important}body[data-dsh-maid-atelier] [data-maid-settings-backdrop-frame]{width:var(--maid-sidebar-width);z-index:0;height:100%;inset:0 auto 0 0}body[data-dsh-maid-atelier][data-maid-settings-open] [data-composer-card]{z-index:0;opacity:.75;pointer-events:none;animation:none}body[data-dsh-maid-atelier][data-maid-settings-in-sidebar] [class*=sidebarCol],body[data-dsh-maid-atelier][data-maid-settings-in-sidebar] [data-maid-settings-ancestor],body[data-dsh-maid-atelier][data-maid-settings-in-sidebar] [data-slot=sidebar\\.settings]{overflow:visible!important}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] button[class*=primary]{corner-shape:round;color:#fffaf0;background:linear-gradient(145deg,#6079b5,#294587);border:1px solid #d8bd82;border-radius:50%;width:44px;height:44px;box-shadow:0 4px 12px #1a326c47,inset 0 0 0 3px #ffffff1f}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] button[class*=primary]:disabled{opacity:.78}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-composer-card]{--maid-composer-surface:linear-gradient(180deg, #192a53eb, #0c193ce6);--maid-composer-shadow:var(--maid-shadow), inset 0 1px #ffffff14}body[data-dsh-maid-atelier] [data-composer-card]:before{content:\"\";box-sizing:border-box;z-index:1;background-image:var(--maid-bow-art), var(--maid-composer-ribbon-left-cap-art), var(--maid-composer-ribbon-right-cap-art), var(--maid-composer-ribbon-left-fill-art), var(--maid-composer-ribbon-right-fill-art);border-style:solid;border-width:72px 54px 52px;border-image-source:var(--maid-composer-frame-art);pointer-events:none;background-position:top,53px 0,right 53px top,154px 0,right 154px top;background-repeat:no-repeat;background-size:auto 69px,102px 32px,102px 32px,max(0px,50% - 184px) 32px,max(0px,50% - 184px) 32px;background-origin:border-box;background-clip:border-box;border-image-slice:170 120 115;border-image-width:72px 54px 52px;border-image-repeat:stretch;position:absolute;inset:-20px -14px -18px}body[data-dsh-maid-atelier][data-maid-composer-motion=dock] [data-phase=active] [data-composer-card]{animation:.52s cubic-bezier(.22,.78,.2,1) both ahFhLW_maidAtelierComposerDock}body[data-dsh-maid-atelier][data-maid-composer-motion=rise] [data-phase=hero] [data-composer-card]{animation:.52s cubic-bezier(.22,.78,.2,1) both ahFhLW_maidAtelierComposerRise}body[data-dsh-maid-atelier][data-maid-composer-motion] [data-composer-card]{will-change:transform}@keyframes ahFhLW_maidAtelierComposerDock{0%{transform:translateY(clamp(-240px,-26vh,-150px))}to{transform:none}}@keyframes ahFhLW_maidAtelierComposerRise{0%{transform:translateY(clamp(150px,26vh,240px))}to{transform:none}}body[data-dsh-maid-atelier] [data-composer-card]:after{content:\"\";z-index:-1;corner-shape:round;background:var(--maid-composer-surface);box-shadow:var(--maid-composer-shadow);backdrop-filter:var(--maid-composer-backdrop-filter);pointer-events:none;border-radius:40px;position:absolute;inset:4px -8px -10px;-webkit-mask:none;mask:none}body[data-dsh-maid-atelier] [data-composer-card]>:not([data-composer-overlay]){z-index:2;position:relative}body[data-dsh-maid-atelier] [data-composer-card][data-maid-composer-has-overlay]{padding-top:46px}body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]{z-index:0;pointer-events:none;height:63px;position:absolute;inset:-20px -14px auto}body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]:before,body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]:after,body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]>[data-maid-composer-lace-center]{content:\"\";background-repeat:repeat-x;background-size:54px 33px;height:33px;position:absolute;top:30px}body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]:before,body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]:after{width:max(0px,50% - 80px)}body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]:before{background-image:var(--maid-composer-lace-art);background-position:-4px 0;left:53px}body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]:after{background-image:var(--maid-composer-lace-art);background-position:right 1px top;right:53px}body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]>[data-maid-composer-lace-center]{background-image:var(--maid-composer-lace-art);background-position:top;background-repeat:no-repeat;width:54px;left:calc(50% - 27px)}body[data-dsh-maid-atelier] [data-composer-card]>[data-slot=\"conversation.input.attachments\"]>:not([class*=mask]){z-index:2;position:relative}body[data-dsh-maid-atelier] [data-composer-card] [data-composer-input]{caret-color:#405a99}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-composer-card] [data-composer-input]{caret-color:#bcd2ff}body[data-dsh-maid-atelier] [data-content-phase=active] [data-composer-card]:has(+[data-composer-dock]){margin-block-end:12px}body[data-dsh-maid-atelier] [data-composer-card]+div[class*=dock]{--maid-dock-tint:#f8faff4d;z-index:22;isolation:isolate;color:#4a5d82;position:relative}body[data-dsh-maid-atelier] [data-composer-card]+div[class*=dock]:before{content:\"\";z-index:-1;pointer-events:none;corner-shape:round;background:linear-gradient(90deg, transparent, var(--maid-dock-tint) 10%, var(--maid-dock-tint) 90%, transparent);backdrop-filter:blur(2px);border-radius:999px;position:absolute;inset:0}body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-slot=\"conversation.composer.dock\"]>[data-slot-item]>* [class*=sep]{color:#4a5d828c}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-composer-card]+div[class*=dock]{--maid-dock-tint:#0a14307a;color:#aebdde}body[data-dsh-maid-atelier] [data-chat-flow-kind=assistant-step]>*>*>*>div[class*=markdown][data-maid-markdown-full-width]{align-self:stretch;width:auto}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-slot=\"conversation.composer.dock\"]>[data-slot-item]>* [class*=sep]{color:#aebdde80}body[data-dsh-maid-atelier] [data-composer-card]+div[class*=dock] [data-slot=\"conversation.composer.dock\"]>[data-slot-item]>:not(dialog):not([role=dialog]){backdrop-filter:none;background:0 0}body[data-dsh-maid-atelier] [data-phase=active] [data-conversation-scroll][data-maid-scroll-no-flow]>[data-composer-seat]{display:none}body[data-dsh-maid-atelier] [data-composer-card] button:not([data-slot=\"conversation.input.left\"] *,[data-slot=\"conversation.input.right\"] *){transition:transform .14s,background-color .14s,box-shadow .14s}body[data-dsh-maid-atelier] [data-composer-card] button:hover:not(:disabled):not([aria-haspopup]):not([data-slot=\"conversation.input.left\"] *,[data-slot=\"conversation.input.right\"] *){transform:translateY(-1px)}body[data-dsh-maid-atelier] [data-composer-card] button[class*=primary]{background:linear-gradient(145deg,#6680bd,#304a91);border:1px solid #e1cfaad1;box-shadow:0 4px 12px #1a326c47}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card]>[class*=row]{min-height:48px;padding:2px 14px 10px}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] [class*=tools]{gap:9px}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] [class*=modes],body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] [class*=trailing]{gap:8px}body[data-dsh-maid-atelier] [data-composer-card]>[class*=row]>[class*=trailing]>[class*=standardControls]{gap:inherit;flex:auto;min-width:0}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] button[class*=add],body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] [class*=modes] button[class*=trigger][data-maid-mode-trigger]{box-sizing:border-box;corner-shape:round;color:#405a99;background:#fffdf8ad;border:1px solid #c5a468ad;border-radius:50%;place-items:center;width:38px;min-width:38px;height:38px;padding:0;display:grid;box-shadow:0 3px 10px #2536631f}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] [class*=modes] button[class*=trigger][data-maid-mode-trigger] [class*=triggerLabel],body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] [class*=modes] button[class*=trigger][data-maid-mode-trigger] [class*=chevron]{display:none}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=hero] [data-composer-card] :is(button[class*=add],[class*=modes] button[class*=trigger][data-maid-mode-trigger]),body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=active] [data-composer-card] :is(button[class*=add],[class*=modes] button[class*=trigger][data-maid-mode-trigger]){color:#ead39f;background:#1c2d58d1;border-color:#d3b477b8;box-shadow:0 3px 12px #00000042,inset 0 0 0 3px #ffffff0d}body[data-dsh-maid-atelier]{--maid-permission-read:#3d63b8;--maid-permission-write:#b07f2c;--maid-permission-full:#c4454f}body[data-dsh-maid-atelier][data-ds-dark-theme]{--maid-permission-read:#91b2f2;--maid-permission-write:#e4c27a;--maid-permission-full:#f2878b}body[data-dsh-maid-atelier] :is([data-maid-mode-trigger]>[class*=triggerIcon],[role=menuitem]>[class*=itemIcon])>svg:has(>path[d^=\"M5.08545 8.13775L7.18455\"]){color:var(--maid-permission-read)}body[data-dsh-maid-atelier] :is([data-maid-mode-trigger]>[class*=triggerIcon],[role=menuitem]>[class*=itemIcon])>svg:has(>path[d^=\"M14 6.68994V4L9.40444\"]){color:var(--maid-permission-write)}body[data-dsh-maid-atelier] :is([data-maid-mode-trigger]>[class*=triggerIcon],[role=menuitem]>[class*=itemIcon])>svg:has(>path[d^=\"M8 4.5V10\"]){color:var(--maid-permission-full)}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] button[class*=primary]{width:38px;height:38px;transform:none}body[data-dsh-maid-atelier] [data-composer-card] [data-slot=\"conversation.input.model\"] button[aria-haspopup=menu]{color:#314979;max-width:360px;height:32px;font-family:Georgia, \"Times New Roman\", var(--dsw-font-family,system-ui, sans-serif);letter-spacing:.01em;border-radius:10px;padding:0 5px 0 8px;font-size:12px;font-weight:600}body[data-dsh-maid-atelier] [data-composer-card] [data-slot=\"conversation.input.model\"] button[aria-haspopup=menu] [data-slot=\"conversation.input.model.label\"]{color:#314979}body[data-dsh-maid-atelier] [data-composer-card] [data-slot=\"conversation.input.model\"] button[aria-haspopup=menu] [class*=triggerCaption]{color:#a77c36;font-family:var(--dsw-font-family,system-ui, sans-serif);font-size:11px;font-weight:650}body[data-dsh-maid-atelier] [data-composer-card] [data-slot=\"conversation.input.model\"] button[aria-haspopup=menu]:not([class*=teamMode]) [class*=triggerCaption]:before{content:\"·\";color:#576994b8;margin-right:4px}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-composer-card] [data-slot=\"conversation.input.model\"] button[aria-haspopup=menu],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-composer-card] [data-slot=\"conversation.input.model\"] button[aria-haspopup=menu] [data-slot=\"conversation.input.model.label\"]{color:#e7ecf7}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-composer-card] [data-slot=\"conversation.input.model\"] button[aria-haspopup=menu] [class*=triggerCaption]{color:#e1c17d}body[data-dsh-maid-atelier] [data-composer-card] button[class$=_trigger][aria-haspopup=dialog][data-maid-context-track][data-maid-context-fill]{background:#e1e9fb80;border:1px solid #455e9938;width:30px;height:30px}body[data-dsh-maid-atelier] [data-composer-card] button[class$=_trigger][aria-haspopup=dialog][data-maid-context-fill] circle[class$=_track]{stroke:#4d6bab;stroke-width:2.2px}body[data-dsh-maid-atelier] [data-composer-card] button[class$=_trigger][aria-haspopup=dialog][data-maid-context-track] circle[class$=_fill]{stroke:#d3a957;stroke-width:2.4px;filter:drop-shadow(0 0 2px #d3a9575c)}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-composer-card] button[class$=_trigger][aria-haspopup=dialog][data-maid-context-track][data-maid-context-fill]{background:#273c708f;border-color:#7d99d83d}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-composer-card] button[class$=_trigger][aria-haspopup=dialog][data-maid-context-fill] circle[class$=_track]{stroke:#7896d4}body[data-dsh-maid-atelier] [data-composer-card] span[data-maid-context-meter] [role=dialog] [class$=_bar]{background:#4767aead}body[data-dsh-maid-atelier] [data-composer-card] span[data-maid-context-meter] [role=dialog] [class$=_segment]{background:var(--meter-tint,#d3a957)}body[data-dsh-maid-atelier] [data-composer-card] span[data-maid-context-meter] [role=dialog] [class$=_header],body[data-dsh-maid-atelier] [data-composer-card] span[data-maid-context-meter] [role=dialog] [class$=_header] span,body[data-dsh-maid-atelier] [data-composer-card] span[data-maid-context-meter] [role=dialog] [class$=_header] div{color:#172347;text-shadow:none}body[data-dsh-maid-atelier] [data-composer-card] span[data-maid-context-meter] [role=dialog] [class$=_headline]{color:#56678c}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-composer-card] span[data-maid-context-meter] [role=dialog] [class$=_header],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-composer-card] span[data-maid-context-meter] [role=dialog] [class$=_header] span,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-composer-card] span[data-maid-context-meter] [role=dialog] [class$=_header] div{color:#f2e7cf}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-composer-card] span[data-maid-context-meter] [role=dialog] [class$=_headline]{color:#afbddb}body[data-dsh-maid-atelier] [data-composer-card] span[data-maid-context-meter] [class$=_colorSystem]{--meter-tint:#f0d99f}body[data-dsh-maid-atelier] [data-composer-card] span[data-maid-context-meter] [class$=_colorTools]{--meter-tint:#dfbd73}body[data-dsh-maid-atelier] [data-composer-card] span[data-maid-context-meter] [class$=_colorMessages]{--meter-tint:#c99a43}@container (width<=560px){body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card]>[class*=row]{padding-inline:10px}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] :is(button[class*=add],[class*=modes] button[class*=trigger][data-maid-mode-trigger]){width:34px;min-width:34px;height:34px}}@media (width<=700px){body[data-dsh-maid-atelier] [data-composer-card][data-maid-composer-has-overlay]{padding-top:34px}body[data-dsh-maid-atelier] [data-composer-card]{gap:8px;padding-top:26px}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-input]{min-height:52px}body[data-dsh-maid-atelier] [data-composer-card]:before{background-position:50% 4px,53px 8px,right 53px top 8px,116px 8px,right 116px top 8px;background-size:auto 54px,64px 20px,64px 20px,max(0px,50% - 146px) 20px,max(0px,50% - 146px) 20px}body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]:before,body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]:after,body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]>[data-maid-composer-lace-center]{top:28px}body[data-dsh-maid-atelier] [data-composer-card] [data-skin-chrome=composer-lace]:before{background-position:-6px 0}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card]>[class*=row],body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card]>[class*=row]{flex-wrap:nowrap;align-items:center;gap:4px;min-height:40px;padding:0 8px 6px}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] [class*=tools],body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] [class*=modes],body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] [class*=trailing],body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] [class*=standardControls],body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] [class*=tools],body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] [class*=modes],body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] [class*=trailing],body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] [class*=standardControls]{gap:4px}body[data-dsh-maid-atelier] [data-composer-card]>[class*=row]>[class*=tools]{flex:none}body[data-dsh-maid-atelier] [data-composer-card]>[class*=row]>[class*=trailing]{flex:1 1 0;min-width:0}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] :is(button[class*=add],button[class*=primary],[class*=modes] button[class*=trigger]),body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] :is(button[class*=add],button[class*=primary],[class*=modes] button[class*=trigger]){box-sizing:border-box;flex:0 0 32px;width:32px;min-width:32px;height:32px;padding:0;transform:none}body[data-dsh-maid-atelier] [data-composer-card] [data-slot=\"conversation.input.model\"]>[class$=_root]{flex:1 1 0;min-width:0}body[data-dsh-maid-atelier] [data-phase=hero] [data-composer-card] [data-slot=\"conversation.input.model\"]>[class$=_root]>button[aria-haspopup=menu],body[data-dsh-maid-atelier] [data-phase=active] [data-composer-card] [data-slot=\"conversation.input.model\"]>[class$=_root]>button[aria-haspopup=menu]{gap:2px;width:100%;max-width:100%;padding:0 2px;font-size:11px}body[data-dsh-maid-atelier] [data-composer-card] [data-slot=\"conversation.input.model\"]>[class$=_root]>button[aria-haspopup=menu]>[class*=triggerLabel]{text-overflow:clip;scrollbar-width:none;flex:auto;overflow-x:auto}body[data-dsh-maid-atelier] [data-composer-card] [data-slot=\"conversation.input.model\"]>[class$=_root]>button[aria-haspopup=menu]>[class*=triggerLabel]::-webkit-scrollbar{display:none}}body[data-dsh-maid-atelier] [data-composer-card]>[data-model-compact] [data-slot=\"conversation.input.model\"]>[class$=_root]{flex:0 auto}body[data-dsh-maid-atelier] [data-composer-card]>[data-model-compact] [data-slot=\"conversation.input.model\"]>[class$=_root]>button[aria-haspopup=menu]{width:auto;max-width:100%;padding:0 4px 0 8px}body[data-dsh-maid-atelier] [data-composer-card]>[data-model-compact]>[class*=trailing]>[class*=standardControls]{flex:0 auto;margin-left:auto}body[data-dsh-maid-atelier] header[class*=header]{border-bottom-color:#c5a46847}body[data-dsh-maid-atelier] [data-read],body[data-dsh-maid-atelier] [data-diff],body[data-dsh-maid-atelier] [class~=md-code-block],body[data-dsh-maid-atelier] [data-terminal]{--dsw-alias-markdown-code-block:#f9fafdf7;--dsw-alias-label-primary:#172347;--dsw-alias-label-secondary:#4d5d7f;--dsw-alias-label-tertiary:#6f7c99;color:#172347;text-shadow:none}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-read],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-diff],body[data-dsh-maid-atelier][data-ds-dark-theme] [class~=md-code-block],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-terminal]{--dsw-alias-markdown-code-block:#0a1430f7;--dsw-alias-label-primary:#edf1fa;--dsw-alias-label-secondary:#bdc9e3;--dsw-alias-label-tertiary:#96a6c9;color:#edf1fa}body[data-dsh-maid-atelier] [data-read],body[data-dsh-maid-atelier] [data-diff],body[data-dsh-maid-atelier] [class~=md-code-block]{--dsl-code-block-background:var(--dsw-alias-markdown-code-block)}body[data-dsh-maid-atelier] [data-turn-trigger]{background:#e8edf9f2;border-color:#c5a4687a;box-shadow:0 6px 20px #1326571a}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-turn-trigger]{background:#1e2f5af7}body[data-dsh-maid-atelier] [data-turn-trigger]:hover{border-color:var(--maid-gold)}body[data-dsh-maid-atelier] [class*=userRow] [class*=bubble]:not([role=tooltip]),body[data-dsh-maid-atelier] [data-command-input] [class*=bubble]:not([role=tooltip]),body[data-dsh-maid-atelier] [data-question-reply] [class$=_bubble]:not([role=tooltip]),body[data-dsh-maid-atelier] [data-question-reply] [class*=_bubble\\ ]:not([role=tooltip]){background:#e8edf9f2;border:1px solid #c5a4687a;box-shadow:0 6px 20px #1326571a}body[data-dsh-maid-atelier][data-ds-dark-theme] [class*=userRow] [class*=bubble]:not([role=tooltip]),body[data-dsh-maid-atelier][data-ds-dark-theme] [data-command-input] [class*=bubble]:not([role=tooltip]),body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-reply] [class$=_bubble]:not([role=tooltip]),body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-reply] [class*=_bubble\\ ]:not([role=tooltip]){background:#1e2f5af7}body[data-dsh-maid-atelier] [data-chat-flow-kind=user],body[data-dsh-maid-atelier] [data-chat-flow-kind=steering],body[data-dsh-maid-atelier] [data-chat-flow-kind=command-input],body[data-dsh-maid-atelier] [data-chat-flow-kind=question-reply]{--dsw-specific-bubble:#e8edf9f2}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-chat-flow-kind=user],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-chat-flow-kind=steering],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-chat-flow-kind=command-input],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-chat-flow-kind=question-reply]{--dsw-specific-bubble:#1e2f5af7}body[data-dsh-maid-atelier] [data-turn-tail]>[data-clock=end]{box-sizing:border-box;width:fit-content;max-width:100%;height:auto;min-height:calc(36px + var(--dsh-content-font-delta,0px));background:#f8fafff0;border:1px solid #c5a4686b;border-radius:10px;flex-wrap:wrap;align-self:flex-start;margin-left:0;padding:3px 8px;box-shadow:0 4px 14px #13265714}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-turn-tail]>[data-clock=end]{background:#121f43f0;border-color:#d3b47766;box-shadow:0 4px 16px #00000038}body[data-dsh-maid-atelier] [data-clock=start]{--dsw-alias-label-secondary:#2f4778;--dsw-alias-label-tertiary:#405273;box-sizing:border-box;background:#f8fafff0;border:1px solid #c5a4686b;border-radius:10px}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-clock=start]{--dsw-alias-label-secondary:#d3ddf2;--dsw-alias-label-tertiary:#b8c5e1;background:#121f43f0;border-color:#d3b47766}body[data-dsh-maid-atelier] [data-clock=start]>span:first-child{padding-inline:10px 0}body[data-dsh-maid-atelier] [data-chat-flow-kind=assistant-step]>*>*>*>div[class*=markdown]{box-sizing:border-box;width:fit-content;max-width:min(100%, calc(var(--dsh-chat-content-width,680px) - 32px));background:#f8fafff0;border:1px solid #c5a4686b;border-radius:18px 18px 18px 7px;align-self:flex-start;padding:14px 18px;box-shadow:0 4px 14px #13265714}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-chat-flow-kind=assistant-step]>*>*>*>div[class*=markdown]{background:#121f43f0;border-color:#d3b47766;box-shadow:0 4px 16px #00000038}body[data-dsh-maid-atelier] [data-dsh-better-display]{--dsw-specific-bubble:#e8edf9f2}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-dsh-better-display]{--dsw-specific-bubble:#1e2f5af7}body[data-dsh-maid-atelier] [data-dsh-better-display] [data-reader-key]:not([data-reader-answer])>div[class$=_user],body[data-dsh-maid-atelier] [data-dsh-better-display] [data-reader-key]:not([data-reader-answer])>div[class*=_user\\ ],body[data-dsh-maid-atelier] [data-dsh-better-display] [data-reader-pending-submission]:not([data-reader-answer])>div[class$=_user],body[data-dsh-maid-atelier] [data-dsh-better-display] [data-reader-pending-submission]:not([data-reader-answer])>div[class*=_user\\ ]{background:#e8edf9f2;border:1px solid #c5a4687a;box-shadow:0 6px 20px #1326571a}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-dsh-better-display] [data-reader-key]:not([data-reader-answer])>div[class$=_user],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-dsh-better-display] [data-reader-key]:not([data-reader-answer])>div[class*=_user\\ ],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-dsh-better-display] [data-reader-pending-submission]:not([data-reader-answer])>div[class$=_user],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-dsh-better-display] [data-reader-pending-submission]:not([data-reader-answer])>div[class*=_user\\ ]{background:#1e2f5af7}body[data-dsh-maid-atelier] [data-dsh-better-display] article[data-reader-answer]{box-sizing:border-box;background:#f8fafff0;border:1px solid #c5a4686b;border-radius:18px 18px 18px 7px;align-self:flex-start;max-width:100%;padding:14px 18px;box-shadow:0 4px 14px #13265714}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-dsh-better-display] article[data-reader-answer]{background:#121f43f0;border-color:#d3b47766;box-shadow:0 4px 16px #00000038}body[data-dsh-maid-atelier] [data-chat-flow-kind=assistant-step] .md-table-wide:not([data-maid-table-frame]){width:100%;max-width:100%;margin-inline:0;padding-inline:0}body[data-dsh-maid-atelier] [data-maid-table-frame]{box-sizing:border-box;scrollbar-color:#475b9159 transparent;background:#f8faff94;border:1px solid #c5a46842;border-radius:8px;width:max-content;max-width:100%;margin-block:10px 14px;margin-inline:auto;padding:3px 4px 4px 8px;transition:border-color .16s,box-shadow .16s;position:relative;overflow:auto hidden;box-shadow:inset 0 1px #ffffff94}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-maid-table-frame]{background:#121f43a3;border-color:#d3b47747;box-shadow:inset 0 1px #ffffff14}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-maid-table-frame]:hover,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-maid-table-frame]:has(>[data-maid-table-expand]:focus-visible){border-color:#d3b4778a;box-shadow:0 0 0 1px #5bd6db2e,0 8px 28px #00000038,inset 0 1px #ffffff1a}body[data-dsh-maid-atelier] [data-maid-table-frame]>table{margin-inline:auto}body[data-dsh-maid-atelier] [data-maid-table-frame]>[data-maid-table-expand]{z-index:3;box-sizing:border-box;color:#172347;cursor:zoom-in;opacity:0;background:#fcfaf5f5;border:1px solid #c5a4689e;border-radius:8px;place-items:center;width:32px;height:32px;padding:0;line-height:1;transition:opacity .15s,transform .22s cubic-bezier(.22,.78,.2,1),background .15s,border-color .15s;display:grid;position:absolute;top:8px;right:8px;transform:translateY(-3px)scale(.92);box-shadow:0 3px 10px #13265724,inset 0 1px #ffffffd1}body[data-dsh-maid-atelier] [data-maid-table-frame]>[data-maid-table-expand]:before{content:\"\";background:currentColor;width:16px;height:16px;display:block;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M10 3h3v3M13 3 9 7M3 10v3h3M3 13l4-4' fill='none' stroke='black' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\") 50%/contain no-repeat}body[data-dsh-maid-atelier] [data-maid-table-frame]>[data-maid-table-expand][hidden]{display:none}body[data-dsh-maid-atelier] [data-maid-table-frame]:hover,body[data-dsh-maid-atelier] [data-maid-table-frame]:has(>[data-maid-table-expand]:focus-visible){border-color:#c5a4687a;box-shadow:0 0 0 1px #5bd6db38,0 8px 26px #1326571a,inset 0 1px #ffffffbd}body[data-dsh-maid-atelier] [data-maid-table-frame][data-maid-table-expandable]:hover>[data-maid-table-expand],body[data-dsh-maid-atelier] [data-maid-table-frame][data-maid-table-expandable]:has(>[data-maid-table-expand]:focus-visible)>[data-maid-table-expand]{opacity:1;transform:none}@media (hover:none),(pointer:coarse){body[data-dsh-maid-atelier] [data-maid-table-frame]>[data-maid-table-expand]{display:none}body[data-dsh-maid-atelier] [data-maid-table-frame]{overscroll-behavior-x:contain}}body[data-dsh-maid-atelier] [data-chat-flow-kind=assistant-step] .md-table-wide table{margin-inline:auto}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-maid-table-frame]>[data-maid-table-expand]{color:#f3e8cf;background:#132652eb;border-color:#d3b4778a;box-shadow:0 10px 24px #00000047,inset 0 1px #ffffff1a}body[data-dsh-maid-atelier] [data-maid-table-lightbox]{z-index:940;inset:var(--maid-titlebar-height,0px) 0 0 var(--maid-sidebar-width,0px);place-items:center;padding:clamp(14px,3vw,28px);animation:.17s both ahFhLW_maidAtelierTableOverlayIn;display:grid;position:fixed}body[data-dsh-maid-atelier] [data-maid-table-lightbox][data-maid-table-closing]{pointer-events:none;animation:.16s both ahFhLW_maidAtelierTableOverlayOut}body[data-dsh-maid-atelier] [data-maid-table-backdrop]{backdrop-filter:blur(8px)saturate(.94);background:#08122d3d;position:absolute;inset:0}body[data-dsh-maid-atelier] [data-maid-table-panel]{box-sizing:border-box;width:min(var(--maid-table-expanded-width,1180px), 100%);max-height:min(820px, calc(100dvh - var(--maid-titlebar-height,0px) - 28px));transform-origin:50%;background:#f8fafff5;border:1px solid #c5a46880;border-radius:14px;grid-template-rows:minmax(0,1fr);animation:.26s cubic-bezier(.22,.78,.2,1) both ahFhLW_maidAtelierTablePanelIn;display:grid;position:relative;overflow:hidden;box-shadow:0 24px 80px #08122d57,inset 0 1px #ffffffc2}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-maid-table-panel]{background:#121f43f7;border-color:#d3b4778c;box-shadow:0 28px 88px #00000094,inset 0 1px #ffffff1a}body[data-dsh-maid-atelier] [data-maid-table-expanded-scroller]{scrollbar-color:#475b9173 transparent;min-width:0;min-height:0;padding:16px 18px;overflow:auto}body[data-dsh-maid-atelier] [data-maid-table-expanded]{width:100%;min-width:0;max-width:none;box-shadow:none;background:0 0;border:0;border-radius:0;margin:0;padding:0;overflow:visible}body[data-dsh-maid-atelier] [data-maid-table-expanded]:after{display:none}body[data-dsh-maid-atelier] [data-maid-table-expanded] table{width:100%;min-width:0}body[data-dsh-maid-atelier] [data-maid-table-expanded] th,body[data-dsh-maid-atelier] [data-maid-table-expanded] td{white-space:normal}body[data-dsh-maid-atelier] [data-maid-table-close]{z-index:3;box-sizing:border-box;corner-shape:round;cursor:pointer;background:#fcfaf5f0;border:1px solid #c5a4687a;border-radius:999px;width:30px;height:30px;padding:0;position:absolute;top:10px;right:10px;box-shadow:0 8px 20px #1326571f}body[data-dsh-maid-atelier] [data-maid-table-close]:before,body[data-dsh-maid-atelier] [data-maid-table-close]:after{content:\"\";border-top:2px solid #172347;width:14px;position:absolute;top:50%;left:50%}body[data-dsh-maid-atelier] [data-maid-table-close]:before{transform:translate(-50%,-50%)rotate(45deg)}body[data-dsh-maid-atelier] [data-maid-table-close]:after{transform:translate(-50%,-50%)rotate(-45deg)}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-maid-table-close]{background:#132652f0;border-color:#d3b4778a}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-maid-table-close]:before,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-maid-table-close]:after{border-top-color:#f3e8cf}@keyframes ahFhLW_maidAtelierTableOverlayIn{0%{opacity:0}to{opacity:1}}@keyframes ahFhLW_maidAtelierTableOverlayOut{0%{opacity:1}to{opacity:0}}@keyframes ahFhLW_maidAtelierTablePanelIn{0%{opacity:0;filter:blur(8px);transform:translateY(12px)scale(.94)}to{opacity:1;filter:none;transform:none}}@media (width<=700px){body[data-dsh-maid-atelier] [data-maid-table-lightbox]{left:0}body[data-dsh-maid-atelier] [data-maid-table-expanded]{width:max-content;min-width:100%}body[data-dsh-maid-atelier] [data-maid-table-expanded] table{width:max-content;min-width:0}}body[data-dsh-maid-atelier] [data-chat-flow]{--dsw-specific-sidebar-fill:var(--dsw-alias-bg-layer-1)}body[data-dsh-maid-atelier] .timeline-task-card{background:#f8faffe0}body[data-dsh-maid-atelier][data-ds-dark-theme] .timeline-task-card{background:#0d193bdb}body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-slot=\"tool.call.toolview\"]>*>[data-disclosure-header],body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-program-call]:not([data-maid-specificity-pad])>*>[data-disclosure-header],body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-team-command]:not([data-maid-specificity-pad])>*>[data-disclosure-header],body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-retry-row]:not([data-maid-specificity-pad])>*>[data-disclosure-header],body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-subcalls-omitted]:not([data-maid-specificity-pad])>*>[data-disclosure-header],body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-tool]:not([data-variant],[data-tool=present])>*>[data-disclosure-header],body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-variant],body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-chat-flow-kind=context],body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-tool=present]{--dsw-alias-label-secondary:#2f4778;--dsw-alias-label-tertiary:#405273}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-slot=\"tool.call.toolview\"]>*>[data-disclosure-header],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-program-call]:not([data-maid-specificity-pad])>*>[data-disclosure-header],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-team-command]:not([data-maid-specificity-pad])>*>[data-disclosure-header],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-retry-row]:not([data-maid-specificity-pad])>*>[data-disclosure-header],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-subcalls-omitted]:not([data-maid-specificity-pad])>*>[data-disclosure-header],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-tool]:not([data-variant],[data-tool=present])>*>[data-disclosure-header],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-variant],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-chat-flow-kind=context],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-tool=present]{--dsw-alias-label-secondary:#d3ddf2;--dsw-alias-label-tertiary:#b8c5e1}body[data-dsh-maid-atelier] :is([data-chat-flow-kind=turn-error]>[data-slot=\"conversation.chat.node\"]>[role=status],[data-chat-flow-kind=turn-max-tokens]>[data-slot=\"conversation.chat.node\"]>[role=status],[data-generation-continuation],[data-retry-row]){--dsw-alias-label-secondary:#2f4778;--dsw-alias-label-tertiary:#405273;--maid-status-wash:#f8faffc2}body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-chat-flow-kind=turn-error]>[data-slot=\"conversation.chat.node\"]>[role=status],[data-chat-flow-kind=turn-max-tokens]>[data-slot=\"conversation.chat.node\"]>[role=status],[data-generation-continuation],[data-retry-row]){--dsw-alias-label-secondary:#d3ddf2;--dsw-alias-label-tertiary:#b8c5e1;--maid-status-wash:#0a1430cc}body[data-dsh-maid-atelier] :is([data-chat-flow-kind=turn-error]>[data-slot=\"conversation.chat.node\"]>[role=status]>:is(div,code),[data-chat-flow-kind=turn-max-tokens]>[data-slot=\"conversation.chat.node\"]>[role=status]>div,[data-generation-continuation],[data-retry-row]>*>[data-disclosure-header]>[data-disclosure-row]){background:var(--maid-status-wash);backdrop-filter:blur(8px)saturate(.92);border-radius:8px;padding-inline:8px}body[data-dsh-maid-atelier] [data-chat-flow-kind=turn-error]>[data-slot=\"conversation.chat.node\"]>[role=status],body[data-dsh-maid-atelier] [data-chat-flow-kind=turn-max-tokens]>[data-slot=\"conversation.chat.node\"]>[role=status]{isolation:isolate;padding-inline-start:8px}body[data-dsh-maid-atelier] [data-chat-flow-kind=turn-error]>[data-slot=\"conversation.chat.node\"]>[role=status]>:first-child,body[data-dsh-maid-atelier] [data-chat-flow-kind=turn-max-tokens]>[data-slot=\"conversation.chat.node\"]>[role=status]>:first-child{z-index:1;position:relative}body[data-dsh-maid-atelier] [data-chat-flow-kind=turn-error]>[data-slot=\"conversation.chat.node\"]>[role=status]>div,body[data-dsh-maid-atelier] [data-chat-flow-kind=turn-max-tokens]>[data-slot=\"conversation.chat.node\"]>[role=status]>div{justify-self:start;margin-inline-start:-26px;padding-inline-start:26px}body[data-dsh-maid-atelier] :is([data-generation-continuation],[data-retry-row]>*>[data-disclosure-header]>[data-disclosure-row]){box-sizing:border-box;flex:0 auto;width:max-content;max-width:100%}body[data-dsh-maid-atelier] [data-retry-row]>[data-open=true]>[data-disclosure-header]+*{background:var(--maid-status-wash);border-radius:8px;margin-top:4px;padding:4px 8px}body[data-dsh-maid-atelier] [data-turn-process]{color:#405273}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-turn-process]{color:#b8c5e1}body[data-dsh-maid-atelier] [data-turn-process]:not(:disabled):hover{color:var(--dsw-alias-label-primary)}html:not([data-maid-plain-process=on]) body[data-dsh-maid-atelier] [data-turn-process]>span{backdrop-filter:blur(8px)saturate(.92);background:#f8faffc2;border-radius:8px;padding-inline:8px}html:not([data-maid-plain-process=on]) body[data-dsh-maid-atelier][data-ds-dark-theme] [data-turn-process]>span{background:#0a1430cc}body[data-dsh-maid-atelier] button[data-compaction-seq]{box-sizing:border-box;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);padding-inline:6px}body[data-dsh-maid-atelier] button[data-compaction-seq]:enabled:hover,body[data-dsh-maid-atelier] button[data-compaction-seq]:enabled:focus-visible{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-overlay)}body[data-dsh-maid-atelier] [data-step-process]>div>button[data-process-activity]{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border:1px solid #c5a46847;border-radius:7px;padding:5px 8px}body[data-dsh-maid-atelier] [data-step-process]>div>button[data-process-activity]:hover,body[data-dsh-maid-atelier] [data-step-process]>div>button[data-process-activity]:focus-visible,body[data-dsh-maid-atelier] [data-step-process]>div>button[data-process-activity][aria-expanded=true]{color:var(--dsw-alias-label-primary);border-color:var(--maid-gold)}body[data-dsh-maid-atelier] [data-step-process]>div>button[data-process-activity][aria-expanded=true]{margin-bottom:10px}body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-variant] [data-disclosure-row],body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-chat-flow-kind=context] [data-disclosure-row]{background:linear-gradient(90deg,#f8faff52,#f8faff33 72%,#f8faff14);border-radius:7px}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-variant] [data-disclosure-row],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-chat-flow-kind=context] [data-disclosure-row]{background:linear-gradient(90deg,#0a143094,#0d193b66 72%,#0d193b29);border-radius:7px}body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) :is([data-variant]:not([data-variant=think])>[data-open=true],[data-chat-flow-kind=context]>[data-slot=\"conversation.chat.node\"]>[data-open=true]){background:linear-gradient(135deg,#f8faff80,#f8faff4d);border-radius:10px;overflow:hidden;box-shadow:inset 0 0 0 1px #ffffff57}body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-variant]:not([data-variant=think])>[data-open=true],[data-chat-flow-kind=context]>[data-slot=\"conversation.chat.node\"]>[data-open=true]){background:linear-gradient(135deg,#0a1430c2,#121f438a);border-radius:10px;overflow:hidden;box-shadow:inset 0 0 0 1px #97a9d82e}body[data-dsh-maid-atelier] :is([data-variant]:not([data-variant=think])>[data-open=true],[data-chat-flow-kind=context]>[data-slot=\"conversation.chat.node\"]>[data-open=true]){backdrop-filter:blur(12px)saturate(.92)}body[data-dsh-maid-atelier] :is([data-variant]>:not([data-open=true]),[data-chat-flow-kind=context]>[data-slot=\"conversation.chat.node\"]>:not([data-open=true]),[data-variant]>:not([data-open=true])>[data-disclosure-header],[data-chat-flow-kind=context]>[data-slot=\"conversation.chat.node\"]>:not([data-open=true])>[data-disclosure-header])>[data-disclosure-row]{backdrop-filter:blur(8px)saturate(.92);border-radius:8px;flex:0 auto;align-self:flex-start;width:max-content;max-width:100%}body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) :is([data-slot=\"tool.call.toolview\"]>*>[data-disclosure-header]>[data-disclosure-row],:is([data-program-call],[data-team-command],[data-subcalls-omitted],[data-tool]:not([data-variant],[data-tool=present]))>*>[data-disclosure-header]>[data-disclosure-row],[data-variant=bash]:not(:has([data-disclosure-row])),[data-chat-flow-kind=system-prompt] [data-disclosure-row],[data-tool=present]>:not([data-open=true])>[data-disclosure-row],[data-tool=present]>:not([data-open=true])>[data-disclosure-header]>[data-disclosure-row]){backdrop-filter:blur(8px)saturate(.92);background:linear-gradient(90deg,#f8faff52,#f8faff33 72%,#f8faff14);border-radius:8px;flex:0 auto;align-self:flex-start;width:max-content;max-width:100%}body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-slot=\"tool.call.toolview\"]>*>[data-disclosure-header]>[data-disclosure-row],:is([data-program-call],[data-team-command],[data-subcalls-omitted],[data-tool]:not([data-variant],[data-tool=present]))>*>[data-disclosure-header]>[data-disclosure-row],[data-variant=bash]:not(:has([data-disclosure-row])),[data-chat-flow-kind=system-prompt] [data-disclosure-row],[data-tool=present]>:not([data-open=true])>[data-disclosure-row],[data-tool=present]>:not([data-open=true])>[data-disclosure-header]>[data-disclosure-row]){backdrop-filter:blur(8px)saturate(.92);background:linear-gradient(90deg,#0a143094,#0d193b66 72%,#0d193b29);border-radius:8px;flex:0 auto;align-self:flex-start;width:max-content;max-width:100%}body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) :is([data-variant]:not([data-variant=think])>[data-open=true],[data-chat-flow-kind=context]>[data-slot=\"conversation.chat.node\"]>[data-open=true],[data-variant]:not([data-variant=think])>[data-open=true]>[data-disclosure-header],[data-chat-flow-kind=context]>[data-slot=\"conversation.chat.node\"]>[data-open=true]>[data-disclosure-header])>[data-disclosure-row],body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-variant]:not([data-variant=think])>[data-open=true],[data-chat-flow-kind=context]>[data-slot=\"conversation.chat.node\"]>[data-open=true],[data-variant]:not([data-variant=think])>[data-open=true]>[data-disclosure-header],[data-chat-flow-kind=context]>[data-slot=\"conversation.chat.node\"]>[data-open=true]>[data-disclosure-header])>[data-disclosure-row]{backdrop-filter:none;background:0 0}body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) :is([data-variant=think]>[data-open=true],[data-variant=think]>[data-open=true]>[data-disclosure-header])>[data-disclosure-row]{background:linear-gradient(90deg,#f8faffb8,#f8faff8f 72%,#f8faff47);border-radius:8px;flex:0 auto;align-self:flex-start;width:max-content;max-width:100%;display:inline-flex}body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-variant=think]>[data-open=true],[data-variant=think]>[data-open=true]>[data-disclosure-header])>[data-disclosure-row]{background:linear-gradient(90deg,#0a1430cc,#0d193ba3 72%,#0d193b57);border-radius:8px;flex:0 auto;align-self:flex-start;width:max-content;max-width:100%;display:inline-flex}body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-variant=think]>[data-open=true]>[data-disclosure-row]+*,body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-variant=think]>[data-open=true]>[data-disclosure-header]+*{box-sizing:border-box;color:#34486f;background:linear-gradient(135deg,#f8faffd6,#f8faffb8);border-radius:10px;align-self:flex-start;width:max-content;max-width:100%;margin-top:4px;padding:.25em .5em;line-height:1.65;display:inline-block;box-shadow:inset 0 0 0 1px #ffffff85}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-variant=think]>[data-open=true]>[data-disclosure-row]+*,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-variant=think]>[data-open=true]>[data-disclosure-header]+*{box-sizing:border-box;color:#c7d2e9;background:linear-gradient(135deg,#0a1430db,#121f43bd);border-radius:10px;align-self:flex-start;width:max-content;max-width:100%;margin-top:4px;padding:.25em .5em;line-height:1.65;display:inline-block;box-shadow:inset 0 0 0 1px #97a9d833}body[data-dsh-maid-atelier] [data-slot=\"conversation.chat.turnTail\"]:has(>:not([data-slot-item]:empty)){box-sizing:border-box;flex-direction:column;align-self:stretch;gap:16px;width:auto;min-width:0;max-width:100%;display:flex!important}body[data-dsh-maid-atelier] [data-slot=\"conversation.chat.turnTail\"]>[data-slot-item]:not(:empty):not(:has([data-changed-files],[data-presented-files-row])){color:#34486f;background:linear-gradient(135deg,#f8faff8f,#f8faff66);background-color:var(--dsw-alias-bg-layer-2);backdrop-filter:none;border-radius:10px;min-width:0;margin-top:4px;padding:.25em .5em;line-height:1.65;box-shadow:inset 0 0 0 1px #ffffff6b;display:block!important}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-slot=\"conversation.chat.turnTail\"]>[data-slot-item]:not(:empty):not(:has([data-changed-files],[data-presented-files-row])){color:#c7d2e9;background:linear-gradient(135deg,#0a1430b3,#121f4385);background-color:var(--dsw-alias-bg-layer-2);box-shadow:inset 0 0 0 1px #97a9d82e}body[data-dsh-maid-atelier] [data-step-process]:not([hidden],[data-group-expanded-mode]):has(>[data-step-process-body]:not([hidden]):is([data-scroll-up],[data-scroll-down])){grid-template-columns:minmax(0,1fr);display:grid}body[data-dsh-maid-atelier] [data-step-process]:not([hidden],[data-group-expanded-mode])>[data-step-process-body]:not([hidden])[data-scroll-up],body[data-dsh-maid-atelier] [data-step-process]:not([hidden],[data-group-expanded-mode])>[data-step-process-body]:not([hidden])[data-scroll-down]{isolation:isolate;grid-area:2/1}body[data-dsh-maid-atelier] [data-step-process]:not([hidden],[data-group-expanded-mode]):has(>[data-step-process-body]:not([hidden]):is([data-scroll-up],[data-scroll-down])):before{content:\"\";backdrop-filter:blur(12px)saturate(.92);pointer-events:none;background:linear-gradient(135deg,#f8faff75,#f8faff52);border-radius:12px;grid-area:2/1;margin:-4px -8px;box-shadow:inset 0 0 0 1px #ffffff57}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-step-process]:not([hidden],[data-group-expanded-mode]):has(>[data-step-process-body]:not([hidden]):is([data-scroll-up],[data-scroll-down])):before{background:linear-gradient(135deg,#0a1430a3,#0d193b75);box-shadow:inset 0 0 0 1px #97a9d829}body[data-dsh-maid-atelier] [data-step-process-body]:not([hidden]):is([data-scroll-up],[data-scroll-down]) :is([data-variant=think]>[data-open=true]>:is([data-disclosure-row],[data-disclosure-header])+*,[data-variant]:not([data-variant=think])>[data-open=true],[data-chat-flow-kind=context]>[data-slot=\"conversation.chat.node\"]>[data-open=true],.timeline-task-card){box-shadow:none;backdrop-filter:none;background:0 0}body[data-dsh-maid-atelier] [data-chat-running]>[class*=runningContent]{--maid-glass-tint:#fafbff80;--maid-glass-tint-low:#ecf1fc57;--maid-glass-rim:#ffffffc7;--maid-glass-shade:#526aa82e;--maid-glass-edge:#c5a46866;--maid-glass-glint:#ffffff8c;isolation:isolate;corner-shape:round;background:linear-gradient(180deg, var(--maid-glass-tint), var(--maid-glass-tint-low));box-shadow:inset 0 1px 0 var(--maid-glass-rim), inset 0 -1px 0 var(--maid-glass-shade), inset 0 0 0 1px var(--maid-glass-edge), 0 4px 14px #1326571a;backdrop-filter:blur(10px)saturate(1.25);border-radius:999px;padding:3px 12px 3px 9px;transition:box-shadow .22s;position:relative;overflow:hidden}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-chat-running]>[class*=runningContent]{--maid-glass-tint:#1c2c5a9e;--maid-glass-tint-low:#0c163480;--maid-glass-rim:#becef54d;--maid-glass-shade:#0000004d;--maid-glass-edge:#d3b47757;--maid-glass-glint:#bed2ff47}body[data-dsh-maid-atelier] [data-chat-running]>[class*=runningContent]:before{content:\"\";z-index:-1;border-radius:inherit;background:linear-gradient(180deg, var(--maid-glass-glint), transparent);opacity:.7;pointer-events:none;position:absolute;inset:0 0 50%}body[data-dsh-maid-atelier] [data-chat-running]>[class*=runningContent]:after{content:\"\";background:linear-gradient(100deg, transparent, var(--maid-glass-glint) 45%, #fff4d966 55%, transparent);pointer-events:none;width:42%;transition:transform;position:absolute;inset:-40% auto -40% 0;transform:translate(-120%)skew(-18deg)}body[data-dsh-maid-atelier] [data-chat-running]>[class*=runningContent]:hover{box-shadow:inset 0 1px 0 var(--maid-glass-rim), inset 0 -1px 0 var(--maid-glass-shade), inset 0 0 0 1px var(--maid-gold), 0 4px 18px #13265729, 0 0 12px #c5a46838}body[data-dsh-maid-atelier] [data-chat-running]>[class*=runningContent]:hover:after{transition:transform .72s cubic-bezier(.22,.78,.2,1);transform:translate(340%)skew(-18deg)}@media (prefers-reduced-motion:reduce){body[data-dsh-maid-atelier] [data-chat-running]>[class*=runningContent]{transition:none}body[data-dsh-maid-atelier] [data-chat-running]>[class*=runningContent]:after{display:none}}body[data-dsh-maid-atelier] [data-tool=present]>[data-open=true]{backdrop-filter:blur(8px)saturate(.92);--dsw-alias-label-secondary:#2f4778;--dsw-alias-label-tertiary:#405273;background:linear-gradient(135deg,#f8faffa3,#f8faff70)}body[data-dsh-maid-atelier] [data-changed-files]{--dsw-alias-label-secondary:#2f4778;--dsw-alias-label-tertiary:#405273;background:linear-gradient(135deg,#f8faffe0,#f8faffc2)}body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-tool=present]>[data-open=true],[data-changed-files]){--dsw-alias-label-secondary:#d3ddf2;--dsw-alias-label-tertiary:#b8c5e1;background:linear-gradient(135deg,#0a1430c2,#121f438a)}body[data-dsh-maid-atelier] [style*=--dsh-hover-preview-fade]:has(>[data-changes-hover-preview]){background:#f9fafd}body[data-dsh-maid-atelier][data-ds-dark-theme] [style*=--dsh-hover-preview-fade]:has(>[data-changes-hover-preview]){background:#0a1430}body[data-dsh-maid-atelier] [data-changes-hover-preview]>:has(>[data-changes-preview-path]){background:#eef2fa;border-bottom-color:#c5a4686b}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-changes-hover-preview]>:has(>[data-changes-preview-path]){background:#121f43;border-bottom-color:#c5a46857}body[data-dsh-maid-atelier] [data-changes-hover-preview] [data-changes-preview-path]{color:#1f2d52;text-shadow:none;font-weight:500}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-changes-hover-preview] [data-changes-preview-path]{color:#e3e9f7}body[data-dsh-maid-atelier] :is([data-tool=present]>:not([data-open=true]),[data-tool=present]>:not([data-open=true])>[data-disclosure-header])>[data-disclosure-row]{border-radius:8px;flex:0 auto;width:max-content;max-width:100%}body[data-dsh-maid-atelier] [data-tool=present]>[data-open=true]{border-radius:10px}body[data-dsh-maid-atelier] [data-terminal] [class*=runState][data-state=ongoing]{filter:drop-shadow(0 0 6px #c5a468b3)}body[data-dsh-maid-atelier] [data-plan-review-key],body[data-dsh-maid-atelier] [data-cua-first-use],body[data-dsh-maid-atelier] [data-question-key]{--dsw-alias-label-primary:#142044;--dsw-alias-label-primary-bluish:#233663;--dsw-alias-label-secondary:#344a75;--dsw-alias-label-tertiary:#50638c;--dsw-alias-label-caption:#6d7994;--dsw-alias-label-dimmed:#a1a8b8;--dsw-alias-label-primary-foreground:#fffaf0;--dsw-alias-border-l1:#745b2f38;--dsw-alias-border-l2:#916e327a;--dsw-alias-border-l2-darkmode-thin:#916e3261;--dsw-alias-border-l4:#495b85a3;--dsw-alias-bg-overlay:#2f457717;--dsw-alias-bg-module-platform:#fffdf8b3;--dsw-alias-interactive-bg-hover:#3e58961c;--dsw-alias-state-business-primary:#385a9e;--dsw-specific-sidebar-nav-item-active-accent:#dbbe7c42;--dsw-alias-button-info-fill:#29477f;--dsw-specific-input-major:transparent;color:#142044;text-shadow:none}body[data-dsh-maid-atelier] [data-plan-review-key]>section,body[data-dsh-maid-atelier] [data-cua-first-use]>section,body[data-dsh-maid-atelier] [data-question-key]>section{backdrop-filter:blur(16px)saturate(.9);background:linear-gradient(145deg,#fffefaf7,#f4f7ffed);border-color:#be9952a8;box-shadow:0 16px 42px #0d1d4638,inset 0 0 0 1px #ffffffbd}body[data-dsh-maid-atelier] [data-question-key] [class*=header],body[data-dsh-maid-atelier] [data-question-key] [class*=header] div,body[data-dsh-maid-atelier] [data-question-key] [class*=header] h2,body[data-dsh-maid-atelier] [data-question-key] [class*=header] span,body[data-dsh-maid-atelier] [data-question-key] [class*=header] button{color:#142044;text-shadow:none}body[data-dsh-maid-atelier] [data-question-key] [class*=header] [class*=eyebrow]{color:#50638c}body[data-dsh-maid-atelier] [data-question-key] h2,body[data-dsh-maid-atelier] [data-question-key] button,body[data-dsh-maid-atelier] [data-question-key] input,body[data-dsh-maid-atelier] [data-question-key] textarea{color:inherit;text-shadow:none}body[data-dsh-maid-atelier] [data-question-key] [role=radio],body[data-dsh-maid-atelier] [data-question-key] [role=checkbox]{border-color:#0000}body[data-dsh-maid-atelier] [data-question-key] [role=radio]:hover,body[data-dsh-maid-atelier] [data-question-key] [role=radio]:focus-visible,body[data-dsh-maid-atelier] [data-question-key] [role=checkbox]:hover,body[data-dsh-maid-atelier] [data-question-key] [role=checkbox]:focus-visible,body[data-dsh-maid-atelier] [data-question-key] [aria-checked=true]{background:linear-gradient(90deg,#dce7ffc2,#faf4e5bd);border-color:#ae88427a;outline:none}body[data-dsh-maid-atelier] [data-question-key] [class*=description]{color:#4e638f}body[data-dsh-maid-atelier] [data-question-key] [class*=badge]{color:#29477f;background:#e5d3a661;border:1px solid #ae884247}body[data-dsh-maid-atelier] [data-question-key] footer>:last-child button:last-child{color:#fffaf0;background:linear-gradient(145deg,#4264a9,#29477f);border-color:#2f4f91;box-shadow:0 4px 12px #19306033}body[data-dsh-maid-atelier] [data-question-key] footer>:last-child button:first-child{color:#243966;background:#fffdf8bd;border-color:#4b608f57}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-plan-review-key],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-cua-first-use],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key]{--dsw-alias-label-primary:#edf1fa;--dsw-alias-label-primary-bluish:#dbe4f7;--dsw-alias-label-secondary:#c6d1e9;--dsw-alias-label-tertiary:#a2b1d0;--dsw-alias-label-caption:#8798bd;--dsw-alias-label-dimmed:#66769a;--dsw-alias-label-primary-foreground:#15234a;--dsw-alias-border-l1:#aabbe233;--dsw-alias-border-l2:#c1a26585;--dsw-alias-border-l2-darkmode-thin:#c1a26570;--dsw-alias-border-l4:#a4b5dd94;--dsw-alias-bg-overlay:#879ed324;--dsw-alias-bg-module-platform:#071230ad;--dsw-alias-interactive-bg-hover:#8ea5da29;--dsw-alias-state-business-primary:#9bb0e1;--dsw-specific-sidebar-nav-item-active-accent:#dbbe7c33;--dsw-alias-button-info-fill:#e7d19e;color:#edf1fa}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-plan-review-key]>section,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-cua-first-use]>section,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key]>section{background:linear-gradient(145deg,#13234cfa,#081330f5);border-color:#d3b477b3;box-shadow:0 18px 46px #0006,inset 0 0 0 1px #ffffff14}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [class*=header],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [class*=header] div,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [class*=header] h2,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [class*=header] span,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [class*=header] button{color:#edf1fa}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [class*=header] [class*=eyebrow]{color:#a2b1d0}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [role=radio]:hover,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [role=radio]:focus-visible,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [role=checkbox]:hover,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [role=checkbox]:focus-visible,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [aria-checked=true]{background:linear-gradient(90deg,#4a63a380,#4c391e61);border-color:#d3b47780}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [class*=description]{color:#aab8d6}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] [class*=badge]{color:#efd79e;background:#d3b4772e;border-color:#dbbe7c57}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] footer>:last-child button:last-child{color:#fffaf0;background:linear-gradient(145deg,#6680bd,#405d9e);border-color:#8299d0;box-shadow:0 5px 14px #00000047}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-question-key] footer>:last-child button:first-child{color:#e7ecf7;background:#16264ee6;border-color:#aec0e657}body[data-dsh-maid-atelier] [data-composer-seat]:not([data-maid-composer-capsule])[data-maid-seat-has-dock] [data-composer-card]{margin-top:20px}body[data-dsh-maid-atelier] [data-queue-dock]{margin-bottom:0}body[data-dsh-maid-atelier] [data-queue-dock]>div{border:.5px solid;border-radius:12px}body[data-dsh-maid-atelier] [data-queue-dock]>div:after{border:none}body[data-dsh-maid-atelier] [data-goal-bar],body[data-dsh-maid-atelier] [data-queue-dock]{--dsw-alias-label-primary-dimmed:#344b78}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-goal-bar],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-queue-dock]{--dsw-alias-label-primary-dimmed:#d7dfef}body[data-dsh-maid-atelier] :is([data-testid=todo-panel],[data-goal-bar]>div,[data-queue-dock]>div){--dsw-alias-label-primary:#172347;--dsw-alias-label-secondary:#344b78;--dsw-alias-label-tertiary:#52658c;--dsw-alias-label-caption:#74809a;color:#172347;background:#fcfaf5f5;border-color:#be99528f;box-shadow:0 8px 24px #0c1b4129}body[data-dsh-maid-atelier] :is([data-testid=todo-panel],[data-goal-bar]>div,[data-queue-dock]>div) button,body[data-dsh-maid-atelier] :is([data-testid=todo-panel],[data-goal-bar]>div,[data-queue-dock]>div) [class*=header],body[data-dsh-maid-atelier] :is([data-testid=todo-panel],[data-goal-bar]>div,[data-queue-dock]>div) [class*=header] span,body[data-dsh-maid-atelier] :is([data-testid=todo-panel],[data-goal-bar]>div,[data-queue-dock]>div) [class*=header] button{color:#172347;text-shadow:none}body[data-dsh-maid-atelier] :is([data-testid=todo-panel],[data-goal-bar]>div,[data-queue-dock]>div) [class*=header]:focus-visible{outline-offset:2px;border-radius:6px;outline:1px solid #be9952c7;box-shadow:0 0 0 2px #fffdf8c2}body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-testid=todo-panel],[data-goal-bar]>div,[data-queue-dock]>div){--dsw-alias-label-primary:#f4ead3;--dsw-alias-label-secondary:#d7dfef;--dsw-alias-label-tertiary:#afbddb;--dsw-alias-label-caption:#8f9fc2;color:#f4ead3;background:#0f1d41f2;border-color:#d3b477a8;box-shadow:0 8px 26px #0000004d,inset 0 1px #ffffff12}body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-testid=todo-panel],[data-goal-bar]>div,[data-queue-dock]>div) button,body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-testid=todo-panel],[data-goal-bar]>div,[data-queue-dock]>div) [class*=header],body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-testid=todo-panel],[data-goal-bar]>div,[data-queue-dock]>div) [class*=header] span,body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-testid=todo-panel],[data-goal-bar]>div,[data-queue-dock]>div) [class*=header] button{color:#f4ead3}body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-testid=todo-panel],[data-goal-bar]>div,[data-queue-dock]>div) [class*=header]:focus-visible{box-shadow:0 0 0 2px #071230b8}body[data-dsh-maid-atelier] :where(dialog):not([data-maid-specificity-pad]):not([data-maid-specificity-pad]),body[data-dsh-maid-atelier] [role=dialog]:not([data-slot=sidebar]>*),body[data-dsh-maid-atelier] [role=alertdialog]:not([data-maid-specificity-pad]),body[data-dsh-maid-atelier] [role=menu]:not([data-maid-specificity-pad]),body[data-dsh-maid-atelier] [data-menu-material]:not([data-maid-specificity-pad]),body[data-dsh-maid-atelier] [data-radix-popper-content-wrapper]>*{color:var(--dsw-alias-label-primary,#172347);text-shadow:none;--dsw-alias-bg-base:#f8faff;--dsw-alias-bg-layer-1:#f8faff;--dsw-alias-bg-layer-2:#ebf0fa;--dsw-alias-bg-layer-3:#e0e7f6;--dsw-alias-bg-overlay:#f8faff;--dsw-specific-selector:#e0e7f6;box-shadow:var(--maid-shadow);border-color:#c5a46885}body[data-dsh-maid-atelier][data-ds-dark-theme] :where(dialog):not([data-maid-specificity-pad]):not([data-maid-specificity-pad]),body[data-dsh-maid-atelier][data-ds-dark-theme] [role=dialog]:not([data-slot=sidebar]>*),body[data-dsh-maid-atelier][data-ds-dark-theme] [role=alertdialog]:not([data-maid-specificity-pad]),body[data-dsh-maid-atelier][data-ds-dark-theme] [role=menu]:not([data-maid-specificity-pad]),body[data-dsh-maid-atelier][data-ds-dark-theme] [data-menu-material]:not([data-maid-specificity-pad]),body[data-dsh-maid-atelier][data-ds-dark-theme] [data-radix-popper-content-wrapper]>*{color:var(--dsw-alias-label-primary,#e7ecf7);--dsw-alias-bg-base:#0d193b;--dsw-alias-bg-layer-1:#121f43;--dsw-alias-bg-layer-2:#182850;--dsw-alias-bg-layer-3:#20315b;--dsw-alias-bg-overlay:#0d193b;--dsw-alias-button-info-fill:#9bb0e1;--dsw-alias-button-info-hover:#b7c6e8;--dsw-specific-selector:#20315b;box-shadow:var(--maid-shadow), inset 0 1px #ffffff14;border-color:#d3b477a8}body[data-dsh-maid-atelier] [data-menu-material] [role=menu]:not([data-menu-material]){box-shadow:none}body[data-dsh-maid-atelier] [data-maid-action-tip]{margin:0;bottom:auto;right:auto}body[data-dsh-maid-atelier] [class*=bubble][role=tooltip][data-side],body[data-dsh-maid-atelier] [role=tooltip][data-side]{background:var(--dsw-alias-tooltip-bg,#2c2c2e);box-shadow:none;color:var(--dsw-static-neutral-bluish-00,#fff);text-shadow:none;border:0}body[data-dsh-maid-atelier] :is([data-slot=sidebar\\.settings] [role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog][aria-modal=true]{--dsw-alias-bg-layer-2:#ebf0faad;isolation:isolate;background:0 0}body[data-dsh-maid-atelier] :is([data-slot=sidebar\\.settings] [role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog][aria-modal=true]:before{content:\"\";z-index:-1;pointer-events:none;background:var(--dsw-alias-bg-layer-2);backdrop-filter:blur(6px)saturate(.9);position:absolute;inset:0}body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-slot=sidebar\\.settings] [role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog][aria-modal=true]{--dsw-alias-bg-layer-2:#182850d1}html[data-windows-titlebar] body[data-dsh-maid-atelier]{--maid-window-strip:var(--dsh-windows-titlebar-height,40px)}html[data-platform=darwin] body[data-dsh-maid-atelier]{--maid-window-strip:var(--dsh-frame-top-clearance,0px)}@media (width>=1100px) and (height>=681px){html[data-windows-titlebar] body[data-dsh-maid-atelier][data-maid-settings-open] :is([data-slot=sidebar\\.settings]>[role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog]{height:min(800px, calc(100vh - 48px - var(--maid-window-strip,0px)));margin-top:var(--maid-window-strip,0px)}}@media (width>=768px){body[data-dsh-maid-atelier] :is([data-slot=sidebar\\.settings]>[role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog]>nav{min-height:0;padding-bottom:28px;position:relative;overflow:hidden}body[data-dsh-maid-atelier] :is([data-slot=sidebar\\.settings]>[role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog]>nav>:first-child{flex-shrink:0}body[data-dsh-maid-atelier] :is([data-slot=sidebar\\.settings]>[role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog]>nav>:last-child{scrollbar-width:none;flex:auto;min-width:0;min-height:0;overflow-y:auto}body[data-dsh-maid-atelier] :is([data-slot=sidebar\\.settings]>[role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog]>nav>:last-child::-webkit-scrollbar{display:none}body[data-dsh-maid-atelier] :is([data-slot=sidebar\\.settings]>[role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog]>nav>:last-child>button{flex-shrink:0}body[data-dsh-maid-atelier] :is([data-slot=sidebar\\.settings]>[role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog]>nav[data-maid-settings-more]:before{content:\"\";box-sizing:border-box;backdrop-filter:blur(8px);pointer-events:none;background:#f7f9ff94;border:1px solid #c5a4687a;border-radius:10px;width:34px;height:20px;position:absolute;bottom:4px;left:calc(50% - 17px);box-shadow:0 2px 6px #0f1e481f,inset 0 1px #ffffff80}body[data-dsh-maid-atelier] :is([data-slot=sidebar\\.settings]>[role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog]>nav[data-maid-settings-more]:after{content:\"\";box-sizing:border-box;pointer-events:none;border:1.5px solid #52699c;border-width:0 1.5px 1.5px 0;width:8px;height:8px;position:absolute;bottom:12px;left:calc(50% - 4px);transform:rotate(45deg)}body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-slot=sidebar\\.settings]>[role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog]>nav[data-maid-settings-more]:before{background:#182850a6;border-color:#d3b4777a;box-shadow:0 2px 6px #0000003d,inset 0 1px #ffffff14}body[data-dsh-maid-atelier][data-ds-dark-theme] :is([data-slot=sidebar\\.settings]>[role=presentation],:where(body>[data-document-portal])>[role=presentation][data-maid-settings-overlay])>[role=dialog]>nav[data-maid-settings-more]:after{border-color:#d3b477}}@supports (appearance:base-select){body[data-dsh-maid-atelier] [role=dialog] select{appearance:base-select;text-align:left;white-space:nowrap;text-overflow:ellipsis;background-image:none;align-items:center;display:flex;overflow:hidden}body[data-dsh-maid-atelier] [role=dialog] select[class$=_selectInput]{box-sizing:border-box;text-align:left;align-items:center;height:32px;padding-block:0;padding-inline:10px;line-height:22px;display:flex}body[data-dsh-maid-atelier] [role=dialog] select::picker-icon{content:\"\";clip-path:polygon(0 0,100% 0,50% 100%);background:#c5a468;flex:none;width:8px;height:6px;margin-left:10px;transition:transform .14s}body[data-dsh-maid-atelier] [role=dialog] select[class$=_selectInput]::picker-icon{flex:none;margin-left:auto}body[data-dsh-maid-atelier] [role=dialog] select:open::picker-icon{transform:rotate(180deg)}body[data-dsh-maid-atelier] [role=dialog] select::picker(select){appearance:base-select;color:#172347;scrollbar-color:#475b914d transparent;background:linear-gradient(145deg,#fcfaf5fa,#dee6f6f5);border:1px solid #c5a468a3;border-radius:10px;min-width:min(200px,100vw - 24px);max-height:min(420px,62vh);margin-block:4px;padding:4px;box-shadow:0 18px 44px #0d1d443d,inset 0 0 0 1px #ffffff85}body[data-dsh-maid-atelier] [role=dialog] select option{color:#4d5d7f;white-space:nowrap;text-overflow:ellipsis;background:0 0;border-left:2px solid #0000;border-radius:6px;align-items:center;min-height:30px;padding:7px 30px 7px 10px;overflow:hidden}body[data-dsh-maid-atelier] [role=dialog] select option:hover,body[data-dsh-maid-atelier] [role=dialog] select option:focus-visible{color:#172347;background:#677eb71f;border-left-color:#c5a468b8}body[data-dsh-maid-atelier] [role=dialog] select option:checked{color:#10204d;background:linear-gradient(90deg,#c5a46838,#0000 74%);border-left-color:#c5a468;font-weight:600}body[data-dsh-maid-atelier] [role=dialog] select option::checkmark{content:\"\";clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:currentColor;border:1px solid;width:7px;height:7px;margin-left:auto}body[data-dsh-maid-atelier][data-ds-dark-theme] [role=dialog] select::picker-icon{background:#d3b477}body[data-dsh-maid-atelier][data-ds-dark-theme] [role=dialog] select::picker(select){color:#e7ecf7;scrollbar-color:#8fa3d357 transparent;background:linear-gradient(145deg,#132652fa,#071333f7);border-color:#d3b477a8;box-shadow:0 20px 48px #0000006b,inset 0 0 0 1px #ffffff14}body[data-dsh-maid-atelier][data-ds-dark-theme] [role=dialog] select option{color:#bdc9e3}body[data-dsh-maid-atelier][data-ds-dark-theme] [role=dialog] select option:hover,body[data-dsh-maid-atelier][data-ds-dark-theme] [role=dialog] select option:focus-visible{color:#e7ecf7;background:#a4b7e524;border-left-color:#d3b477c7}body[data-dsh-maid-atelier][data-ds-dark-theme] [role=dialog] select option:checked{color:#f3e8cf;background:linear-gradient(90deg,#d3b47733,#0000 74%);border-left-color:#d3b477}}body[data-dsh-maid-atelier] [class*=titlebar]>[class*=button]:first-of-type{display:none}body[data-dsh-maid-atelier] [data-skin-chrome=titlebar-brand]{color:#f3e3c0;--dsw-alias-label-primary-inverted:#10204d;pointer-events:none;justify-content:center;align-items:center;display:inline-flex;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)}body[data-dsh-maid-atelier] [data-skin-chrome=titlebar-brand] svg{filter:drop-shadow(0 1px 2px #02081c9e);flex:none;width:auto;height:18px;display:block}@media (width<=700px){body[data-dsh-maid-atelier] [data-conversation-scroll]{scrollbar-width:none;margin-right:0}body[data-dsh-maid-atelier] [data-conversation-scroll]::-webkit-scrollbar{display:none}body[data-dsh-maid-atelier] [data-conversation-scroll][data-maid-scroll-has-overlay]>[data-composer-seat]{right:0}}html[data-dsh-whale-maid-workspace-font=system] body[data-dsh-maid-atelier]{--maid-workspace-font:var(--dsw-font-family,system-ui, sans-serif)}body[data-dsh-maid-atelier] [data-slot=sidebar\\.workspaces] :is([data-sidebar-workspace-header],[data-sidebar-workspace-header] input[type=text],[role=treeitem][data-row-key],[data-maid-workspace-row],[data-maid-session-row]):not(:where(dialog *,[role=dialog]:not([data-slot=sidebar]>*) *,[role=alertdialog] *,[role=menu] *,[data-menu-material] *)){font-family:var(--maid-workspace-font)}html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier]{--maid-prose-font:Georgia, \"Times New Roman\", \"Songti SC\", \"Noto Serif SC\", \"Noto Serif CJK SC\", STSong, SimSun, serif}html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-chat-flow],html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-slot=\"conversation.chat.flow\"],html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-message-bubble]{--dsw-font-family:var(--maid-prose-font);font-family:var(--maid-prose-font)}html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-slot=\"conversation.chat.flow\"] [data-text-interaction-source]:not(maid-specificity-pad),html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-slot=\"conversation.chat.flow\"] [data-markdown-variant]:not(maid-specificity-pad),html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-slot=\"conversation.chat.flow\"] div[class*=markdown],html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-chat-flow] [data-text-interaction-source]:not(maid-specificity-pad),html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-chat-flow] [data-markdown-variant]:not(maid-specificity-pad),html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-chat-flow] div[class*=markdown]{&,& h1,& h2,& h3,& h4,& h5,& h6,& p,& li,& blockquote,& td,& th{font-family:var(--maid-prose-font)}& code,& pre,& kbd,& samp{font-family:var(--ds-font-family-code,ui-monospace, \"SF Mono\", Menlo, Consolas, monospace)}}html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-slot=\"conversation.composer.bar\"] [data-composer-card] [data-composer-input],html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-slot=\"conversation.composer.bar\"] [data-composer-card] :where(textarea):not([data-maid-specificity-pad]),html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-slot=\"conversation.composer.bar\"] [data-composer-card] :where(button):not([data-maid-specificity-pad]),html[data-dsh-whale-maid-font=serif] body[data-dsh-maid-atelier] [data-slot=\"conversation.composer.bar\"] [data-composer-card] [data-slot=\"conversation.input.model.label\"]{font-family:var(--maid-prose-font)}body[data-dsh-maid-atelier] [data-skin-chrome=top-trim]{top:0}body[data-dsh-maid-atelier] [class*=titlebar]{background:linear-gradient(#1f3876e6 0%,#162b61ed 25%,#0d1d46f5 55%,#091333fa 100%);border-bottom:1px solid #c5a4686b;position:relative}body[data-dsh-maid-atelier][data-ds-dark-theme] [class*=titlebar]{background:linear-gradient(#17295ce6 0%,#0f1e48ed 25%,#081334f5 55%,#040b26fa 100%);border-bottom-color:#d3b47780}body[data-dsh-maid-atelier] [class*=titlebar] [class*=button]{color:#d9bd83}body[data-dsh-maid-atelier] [class*=titlebar] [class*=button]:hover{color:#f3e3c0;background:#5775be47}@media (width<=700px){body[data-dsh-maid-atelier] [data-conversation-scroll] [class*=viewArea]{--dsh-composer-side-clearance:0px}}@media (pointer:coarse){body[data-dsh-maid-atelier]{-webkit-tap-highlight-color:transparent}body[data-dsh-maid-atelier] :where(button):not([data-maid-specificity-pad]),body[data-dsh-maid-atelier] [role=button],body[data-dsh-maid-atelier] :where(select):not([data-maid-specificity-pad]),body[data-dsh-maid-atelier] :where(input):not([data-maid-specificity-pad]){touch-action:manipulation}body[data-dsh-maid-atelier] [data-maid-table-close]{width:44px;height:44px}body[data-dsh-maid-atelier] [data-maid-table-close]:before,body[data-dsh-maid-atelier] [data-maid-table-close]:after{width:20px}body[data-dsh-maid-atelier] [data-composer-seat]{padding-bottom:max(0px, env(safe-area-inset-bottom,0px))}}@media (prefers-reduced-motion:reduce){body[data-dsh-maid-atelier] [data-maid-session-row] span[data-state=ongoing]{will-change:auto;animation:none}body[data-dsh-maid-atelier] [data-maid-session-row] span[data-state=ongoing] span{animation:none}body[data-dsh-maid-atelier] [data-composer-card] button,body[data-dsh-maid-atelier] [data-maid-table-frame],body[data-dsh-maid-atelier] [data-maid-table-frame]>[data-maid-table-expand],body[data-dsh-maid-atelier] [data-maid-table-lightbox],body[data-dsh-maid-atelier] [data-maid-table-panel],body[data-dsh-maid-atelier] [data-composer-card],body[data-dsh-maid-atelier] [data-composer-input]{transition:none;animation:none}}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card],body[data-dsh-maid-atelier] [data-content-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card]{corner-shape:round;background:var(--maid-composer-surface);border:1px solid #c5a46880;border-radius:999px;gap:0;max-width:320px;min-height:34px;padding:0;transition:border-color .15s,box-shadow .15s,transform .15s;animation:.22s cubic-bezier(.22,.78,.2,1) both ahFhLW_maidAtelierCapsuleIn;overflow:hidden;box-shadow:0 4px 14px #0f1e4824,inset 0 1px #fff9}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card],body[data-dsh-maid-atelier][data-ds-dark-theme] [data-content-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card]{box-shadow:0 4px 14px #0000006b,inset 0 1px #ffffff12}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-seat][data-maid-composer-capsule] :is([data-input-scroll],[data-composer-card]>[class*=row]),body[data-dsh-maid-atelier] [data-content-phase=active] [data-composer-seat][data-maid-composer-capsule] :is([data-input-scroll],[data-composer-card]>[class*=row]){display:none!important}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-slot=\"conversation.composer.dock\"],body[data-dsh-maid-atelier] [data-content-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-slot=\"conversation.composer.dock\"]{display:none}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card]:before,body[data-dsh-maid-atelier] [data-content-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card]:before{content:none;filter:none;border-image-source:none;display:none}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card] [data-skin-chrome=composer-lace],body[data-dsh-maid-atelier] [data-content-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card] [data-skin-chrome=composer-lace]{display:none}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card]:after,body[data-dsh-maid-atelier] [data-content-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card]:after{content:\"✎ 给智能体发消息\";z-index:1;border-radius:inherit;box-shadow:none;backdrop-filter:none;color:var(--dsw-alias-label-caption);font-family:Georgia, \"Times New Roman\", var(--dsw-font-family,system-ui, sans-serif);letter-spacing:.02em;cursor:text;pointer-events:none;background:0 0;justify-content:center;align-items:center;font-size:13px;display:flex;inset:0}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card]:hover,body[data-dsh-maid-atelier] [data-content-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card]:hover{border-color:#e1bf7cd9;transform:translateY(-1px);box-shadow:0 6px 18px #0f1e4833,inset 0 1px #ffffffb3}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card]:hover:has([aria-haspopup][aria-expanded=true]),body[data-dsh-maid-atelier] [data-content-phase=active] [data-composer-seat][data-maid-composer-capsule] [data-composer-card]:hover:has([aria-haspopup][aria-expanded=true]){transform:none}body[data-dsh-maid-atelier] [data-phase=active] [data-composer-seat][data-maid-composer-expanding] [data-composer-card],body[data-dsh-maid-atelier] [data-content-phase=active] [data-composer-seat][data-maid-composer-expanding] [data-composer-card]{animation:.26s cubic-bezier(.22,.78,.2,1) both ahFhLW_maidAtelierCapsuleOut}body[data-dsh-maid-atelier] [data-phase=active] [data-conversation-content]>[data-slot-factory-children=\"conversation.content:widthControls\"]>[data-width-handle=left][data-side=left]:after,body[data-dsh-maid-atelier] [data-phase=active] [data-conversation-content]>[data-slot-factory-children=\"conversation.content:widthControls\"]>[data-width-handle=right][data-side=right]:after{background:linear-gradient(to bottom, transparent calc(var(--dsh-width-handle-pointer-y,50%) - 56px), #4b95ba38 calc(var(--dsh-width-handle-pointer-y,50%) - 46px), #4b95ba calc(var(--dsh-width-handle-pointer-y,50%) - 30px), #accfe0 calc(var(--dsh-width-handle-pointer-y,50%) - 14px), #fbfdff var(--dsh-width-handle-pointer-y,50%), #accfe0 calc(var(--dsh-width-handle-pointer-y,50%) + 14px), #4b95ba calc(var(--dsh-width-handle-pointer-y,50%) + 30px), #4b95ba38 calc(var(--dsh-width-handle-pointer-y,50%) + 46px), transparent calc(var(--dsh-width-handle-pointer-y,50%) + 56px));filter:drop-shadow(0 0 1px #fbfdfff5)drop-shadow(0 0 4px #4b95ba80);width:3px}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=active] [data-conversation-content]>[data-slot-factory-children=\"conversation.content:widthControls\"]>[data-width-handle=left][data-side=left]:after,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=active] [data-conversation-content]>[data-slot-factory-children=\"conversation.content:widthControls\"]>[data-width-handle=right][data-side=right]:after{background:linear-gradient(to bottom, transparent calc(var(--dsh-width-handle-pointer-y,50%) - 54px), var(--maid-periwinkle) calc(var(--dsh-width-handle-pointer-y,50%) - 36px), var(--maid-gold-soft) calc(var(--dsh-width-handle-pointer-y,50%) - 12px), var(--maid-porcelain) var(--dsh-width-handle-pointer-y,50%), var(--maid-gold-soft) calc(var(--dsh-width-handle-pointer-y,50%) + 12px), var(--maid-periwinkle) calc(var(--dsh-width-handle-pointer-y,50%) + 36px), transparent calc(var(--dsh-width-handle-pointer-y,50%) + 54px));filter:drop-shadow(0 0 1px #091333fa)drop-shadow(0 0 6px #e2cfaad1)}body[data-dsh-maid-atelier] [data-phase=active] [data-conversation-content]>[data-slot-factory-children=\"conversation.content:widthControls\"]>[data-width-handle=left][data-side=left]:hover:after,body[data-dsh-maid-atelier] [data-phase=active] [data-conversation-content]>[data-slot-factory-children=\"conversation.content:widthControls\"]>[data-width-handle=left][data-side=left][data-dragging]:after,body[data-dsh-maid-atelier] [data-phase=active] [data-conversation-content]>[data-slot-factory-children=\"conversation.content:widthControls\"]>[data-width-handle=right][data-side=right]:hover:after,body[data-dsh-maid-atelier] [data-phase=active] [data-conversation-content]>[data-slot-factory-children=\"conversation.content:widthControls\"]>[data-width-handle=right][data-side=right][data-dragging]:after{transform-origin:50%;animation:1.15s ease-in-out infinite ahFhLW_maidAtelierWidthHandlePulse}body[data-dsh-maid-atelier] button[class*=toBottom]{box-sizing:border-box;color:var(--maid-ink);background:linear-gradient(#fbfaf6 0%,#e6ecf8 100%);border:1px solid #c5a4689e;transition:box-shadow .14s,border-color .14s;box-shadow:inset 0 1px #ffffffd9,0 3px 10px #13265729}body[data-dsh-maid-atelier] button[class*=toBottom] svg{stroke-width:1.5px;width:16px;height:16px}body[data-dsh-maid-atelier] button[class*=toBottom]:hover,body[data-dsh-maid-atelier] button[class*=toBottom]:focus-visible{border-color:var(--maid-gold);background:linear-gradient(#fffdf8 0%,#edf1fa 100%);box-shadow:inset 0 1px #ffffffe6,0 4px 14px #13265733}body[data-dsh-maid-atelier] button[class*=toBottom]:focus-visible{outline:2px solid var(--maid-indigo);outline-offset:2px}body[data-dsh-maid-atelier] button[class*=toBottom]:active{box-shadow:inset 0 1px 3px #1326572e,0 1px 4px #13265724}body[data-dsh-maid-atelier][data-ds-dark-theme] button[class*=toBottom]{color:var(--maid-gold-soft);background:linear-gradient(#22397a 0%,#12245a 100%);border-color:#d3b4778c;box-shadow:inset 0 1px #becef238,0 3px 12px #00000061}body[data-dsh-maid-atelier][data-ds-dark-theme] button[class*=toBottom]:hover,body[data-dsh-maid-atelier][data-ds-dark-theme] button[class*=toBottom]:focus-visible{background:linear-gradient(#2a4386 0%,#172d68 100%);border-color:#e2cfaad9;box-shadow:inset 0 1px #becef247,0 4px 16px #00000070}body[data-dsh-maid-atelier][data-ds-dark-theme] button[class*=toBottom]:focus-visible{outline-color:var(--maid-gold-soft)}body[data-dsh-maid-atelier][data-ds-dark-theme] button[class*=toBottom]:active{box-shadow:inset 0 1px 3px #0006,0 1px 5px #00000052}@media (prefers-reduced-motion:reduce){body[data-dsh-maid-atelier] button[class*=toBottom]{transition:none}}body[data-dsh-maid-atelier] [data-phase=active] [data-maid-turn-rail]>nav button[type=button][aria-label]:before{background:#526aa8b8;box-shadow:0 0 0 1px #f8f6f08a}body[data-dsh-maid-atelier] [data-phase=active] [data-maid-turn-rail]>nav button[type=button][aria-label]:hover:before,body[data-dsh-maid-atelier] [data-phase=active] [data-maid-turn-rail]>nav button[type=button][aria-label]:focus-visible:before{background:var(--maid-gold);box-shadow:0 0 0 1px var(--maid-porcelain), 0 0 7px #c5a468b8}body[data-dsh-maid-atelier] [data-phase=active] [data-maid-turn-rail]>nav button[type=button][aria-label][aria-current=true]:before{background:var(--maid-ink);box-shadow:0 0 0 1px var(--maid-gold-soft), 0 0 7px #17234780}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=active] [data-maid-turn-rail]>nav button[type=button][aria-label]:before{background:#8ea5dab8;box-shadow:0 0 0 1px #091333e6}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=active] [data-maid-turn-rail]>nav button[type=button][aria-label]:hover:before,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=active] [data-maid-turn-rail]>nav button[type=button][aria-label]:focus-visible:before,body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=active] [data-maid-turn-rail]>nav button[type=button][aria-label][aria-current=true]:before{background:var(--maid-gold-soft);box-shadow:0 0 0 1px var(--maid-porcelain), 0 0 8px #e2cfaac2}body[data-dsh-maid-atelier] [data-phase=active] [data-maid-turn-rail]>nav>[role=tooltip]{background:#f9fafd}body[data-dsh-maid-atelier][data-ds-dark-theme] [data-phase=active] [data-maid-turn-rail]>nav>[role=tooltip]{background:#0a1430}@keyframes ahFhLW_maidAtelierWidthHandlePulse{0%,to{opacity:.78;transform:scaleX(.82)}50%{opacity:1;transform:scaleX(1.2)}}@media (prefers-reduced-motion:reduce){body[data-dsh-maid-atelier] [id=root]>div[data-slot=root]>div[class*=frame]:not([data-sidebar-collapsed]) [class*=sidebarCol],body[data-dsh-maid-atelier] [data-phase=active] [data-conversation-content]>[data-slot-factory-children=\"conversation.content:widthControls\"]>[data-width-handle=left][data-side=left]:after,body[data-dsh-maid-atelier] [data-phase=active] [data-conversation-content]>[data-slot-factory-children=\"conversation.content:widthControls\"]>[data-width-handle=right][data-side=right]:after{animation:none}}@keyframes ahFhLW_maidAtelierCapsuleIn{0%{opacity:0;transform:translateY(10px)scale(.94)}to{opacity:1;transform:none}}@keyframes ahFhLW_maidAtelierCapsuleOut{0%{opacity:.35;transform:translateY(8px)}to{opacity:1;transform:none}}body[data-dsh-maid-atelier] [data-session-panel],body[data-dsh-maid-atelier] [data-selection-action-bar],body[data-dsh-maid-atelier] [data-forge-review-status-float]{background:var(--dsw-alias-bg-overlay);box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l3), var(--maid-shadow);border-radius:14px}body[data-dsh-maid-atelier] [data-selection-action-bar]{--dsw-alias-button-floating-hover:var(--dsw-alias-interactive-bg-hover)}body[data-dsh-maid-atelier] [data-session-panel] [data-activity-row][data-expanded=true]{background:var(--dsw-alias-interactive-bg-hover);box-shadow:inset 2px 0 var(--dsw-alias-border-l3)}body[data-dsh-maid-atelier] [data-activity-content] [data-job-output-panel] [data-terminal]{border-color:var(--dsw-alias-border-l2);border-radius:14px}body[data-dsh-maid-atelier] [data-drop-zone]{--dsw-alias-bg-base:var(--dsw-alias-bg-overlay);--dsw-alias-brand-primary-new-colorprimary-new-color:var(--dsw-alias-brand-primary)}" },
		"src/client/plugin-icons.generated.module.css": { text: () => "body[data-dsh-maid-atelier] [data-plugin-item=shell]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item-detail=shell]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item=shell]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item-detail=shell]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Crect%20x%3D%227%22%20y%3D%229%22%20width%3D%2222%22%20height%3D%2218%22%20rx%3D%224%22%20fill%3D%22url\\(%23maid-terminal\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M12.25%2014.5l3.5%203.5-3.5%203.5%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M18.5%2021.5h5%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-terminal%22%20x1%3D%2218%22%20y1%3D%229%22%20x2%3D%2218%22%20y2%3D%2227%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-item=agent-loop]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item-detail=agent-loop]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item=agent-loop]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item-detail=agent-loop]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M18.05%2028.49C12.09%2028.49%207.25%2023.66%207.25%2017.69C13.21%2017.69%2018.05%2022.53%2018.05%2028.49Z%22%20fill%3D%22%238ea5da%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M18.05%206.9C12.09%206.9%207.25%2011.73%207.25%2017.69C13.21%2017.69%2018.05%2012.86%2018.05%206.9Z%22%20fill%3D%22url\\(%23maid-loop\\)%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M18.05%2028.49C24.01%2028.49%2028.85%2023.66%2028.85%2017.69C22.88%2017.69%2018.05%2022.53%2018.05%2028.49Z%22%20fill%3D%22%2331498f%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M18.05%206.9C24.01%206.9%2028.85%2011.73%2028.85%2017.69C22.88%2017.69%2018.05%2012.86%2018.05%206.9Z%22%20fill%3D%22%23c5a468%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2218.05%22%20cy%3D%2217.69%22%20r%3D%221.6%22%20fill%3D%22%23fffaf0%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%220.9%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-loop%22%20x1%3D%2216.8%22%20y1%3D%2216.2%22%20x2%3D%229%22%20y2%3D%228.7%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-item=subagent]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item-detail=subagent]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item=subagent]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item-detail=subagent]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Crect%20x%3D%228.75%22%20y%3D%228.75%22%20width%3D%2212.5%22%20height%3D%2212.5%22%20rx%3D%223%22%20fill%3D%22%238ea5da%22%20fill-opacity%3D%220.85%22%2F%3E%0A%20%20%3Crect%20x%3D%2214.75%22%20y%3D%2214.75%22%20width%3D%2212.75%22%20height%3D%2212.75%22%20rx%3D%223%22%20fill%3D%22url\\(%23maid-subagent\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M21.1%2018.1L21.94%2020.26L24.1%2021.1L21.94%2021.94L21.1%2024.1L20.26%2021.94L18.1%2021.1L20.26%2020.26Z%22%20fill%3D%22%23fffaf0%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-subagent%22%20x1%3D%2221%22%20y1%3D%2214.75%22%20x2%3D%2221%22%20y2%3D%2227.5%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-item=web-search]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item-detail=web-search]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item=web-search]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item-detail=web-search]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M22.2%2022.2l5.3%205.3%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%223.25%22%20stroke-linecap%3D%22butt%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2215.75%22%20cy%3D%2215.75%22%20r%3D%226.5%22%20stroke%3D%22url\\(%23maid-search\\)%22%20stroke-width%3D%223.5%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M15.75%2012.75L16.59%2014.91L18.75%2015.75L16.59%2016.59L15.75%2018.75L14.91%2016.59L12.75%2015.75L14.91%2014.91Z%22%20fill%3D%22%23c5a468%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-search%22%20x1%3D%229%22%20y1%3D%229%22%20x2%3D%2222.5%22%20y2%3D%2222.5%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-item=ui-cua]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item-detail=ui-cua]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item=ui-cua]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item-detail=ui-cua]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M14%209.5V26.75L18.25%2022.75L21.25%2029.25L24.25%2027.9L21.25%2021.45L27%2021Z%22%20fill%3D%22url\\(%23maid-computer-use\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M14%204.75V6.75M8.25%209.5H10.25M10%205.5L11.4%206.9%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-computer-use%22%20x1%3D%2220.5%22%20y1%3D%229.5%22%20x2%3D%2220.5%22%20y2%3D%2229.25%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-item=auxiliary-model\\:session-title]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item-detail=auxiliary-model\\:session-title]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item=auxiliary-model\\:session-title]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item-detail=auxiliary-model\\:session-title]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Crect%20x%3D%2211.5%22%20y%3D%228%22%20width%3D%2217%22%20height%3D%2214%22%20rx%3D%223%22%20fill%3D%22%238ea5da%22%20fill-opacity%3D%220.6%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M10%2012H23C24.38%2012%2025.5%2013.12%2025.5%2014.5V23.5C25.5%2024.88%2024.38%2026%2023%2026H14.5L10.9%2029.6C10.5%2030%2010%2029.8%2010%2029.25V26C8.62%2026%207.5%2024.88%207.5%2023.5V14.5C7.5%2013.12%208.62%2012%2010%2012Z%22%20fill%3D%22url\\(%23maid-session-titles\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M12.75%2016H20.25M16.5%2016V22%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%221.6%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M27%207L27.7%208.8L29.5%209.5L27.7%2010.2L27%2012L26.3%2010.2L24.5%209.5L26.3%208.8Z%22%20fill%3D%22%23c5a468%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-session-titles%22%20x1%3D%2216.5%22%20y1%3D%2212%22%20x2%3D%2216.5%22%20y2%3D%2230%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M9%2016v4M13.5%2012.25v11.5M22.5%209.5v17M27%2016v4%22%20stroke%3D%22url\\(%23maid-voice-input\\)%22%20stroke-width%3D%222.75%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M18%2014.25v7.5%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222.75%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-voice-input%22%20x1%3D%2218%22%20y1%3D%229%22%20x2%3D%2218%22%20y2%3D%2227%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Crect%20x%3D%228%22%20y%3D%228%22%20width%3D%229%22%20height%3D%229%22%20rx%3D%222.75%22%20fill%3D%22url\\(%23maid-plugin-market\\)%22%2F%3E%0A%20%20%3Crect%20x%3D%2219%22%20y%3D%228%22%20width%3D%229%22%20height%3D%229%22%20rx%3D%222.75%22%20fill%3D%22%238ea5da%22%2F%3E%0A%20%20%3Crect%20x%3D%228%22%20y%3D%2219%22%20width%3D%229%22%20height%3D%229%22%20rx%3D%222.75%22%20fill%3D%22%2331498f%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M23.5%2019.5v8M19.5%2023.5h8%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222.75%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-plugin-market%22%20x1%3D%2212.5%22%20y1%3D%228%22%20x2%3D%2212.5%22%20y2%3D%2217%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M18%206.5l9.25%203.1a1%201%200%200%201%20.7.95v6.65c0%205.4-4%2010.2-9.95%2011.8C12.05%2027.4%208%2022.6%208%2017.2v-6.65a1%201%200%200%201%20.7-.95z%22%20fill%3D%22url\\(%23maid-auto-review\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M13.75%2017.75l2.75%202.75%205.5-5.5%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-auto-review%22%20x1%3D%2218%22%20y1%3D%226.5%22%20x2%3D%2218%22%20y2%3D%2229%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M11.5%2012.5v11M11.5%2019h4.5c4.5%200%208.5-2.5%208.5-6.5%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2211.5%22%20cy%3D%2210.5%22%20r%3D%223.5%22%20fill%3D%22%238ea5da%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2211.5%22%20cy%3D%2225.5%22%20r%3D%223.5%22%20fill%3D%22url\\(%23maid-tool-worktree\\)%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2224.5%22%20cy%3D%2210.5%22%20r%3D%223.5%22%20fill%3D%22%2331498f%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-tool-worktree%22%20x1%3D%2211.5%22%20y1%3D%2222%22%20x2%3D%2211.5%22%20y2%3D%2229%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Crect%20x%3D%2211.5%22%20y%3D%228%22%20width%3D%2217%22%20height%3D%2214%22%20rx%3D%223%22%20fill%3D%22%238ea5da%22%20fill-opacity%3D%220.6%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M10%2012H23C24.38%2012%2025.5%2013.12%2025.5%2014.5V23.5C25.5%2024.88%2024.38%2026%2023%2026H14.5L10.9%2029.6C10.5%2030%2010%2029.8%2010%2029.25V26C8.62%2026%207.5%2024.88%207.5%2023.5V14.5C7.5%2013.12%208.62%2012%2010%2012Z%22%20fill%3D%22url\\(%23maid-session-titles\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M12.75%2016H20.25M16.5%2016V22%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%221.6%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M27%207L27.7%208.8L29.5%209.5L27.7%2010.2L27%2012L26.3%2010.2L24.5%209.5L26.3%208.8Z%22%20fill%3D%22%23c5a468%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-session-titles%22%20x1%3D%2216.5%22%20y1%3D%2212%22%20x2%3D%2216.5%22%20y2%3D%2230%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Crect%20x%3D%226%22%20y%3D%2211.5%22%20width%3D%2224%22%20height%3D%2213%22%20rx%3D%223%22%20fill%3D%22url\\(%23maid-skill-badge\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M10%2015V21H11.5C13.2%2021%2014%2020%2014%2018C14%2016%2013.2%2015%2011.5%2015H10Z%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%221.25%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M19.9%2015.4C19.2%2015%2018.7%2015%2018%2015C16.7%2015%2016%2015.6%2016%2016.5C16%2017.5%2016.9%2017.8%2018%2018C19.2%2018.2%2020%2018.6%2020%2019.5C20%2020.4%2019.2%2021%2018%2021C17.2%2021%2016.5%2020.8%2016%2020.4%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%221.25%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M22%2015V21M26%2015V21M22%2018H26%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%221.25%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-skill-badge%22%20x1%3D%2218%22%20y1%3D%2211.5%22%20x2%3D%2218%22%20y2%3D%2224.5%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Crect%20x%3D%228.75%22%20y%3D%228.75%22%20width%3D%2212.5%22%20height%3D%2212.5%22%20rx%3D%223%22%20fill%3D%22%238ea5da%22%20fill-opacity%3D%220.85%22%2F%3E%0A%20%20%3Crect%20x%3D%2214.75%22%20y%3D%2214.75%22%20width%3D%2212.75%22%20height%3D%2212.75%22%20rx%3D%223%22%20fill%3D%22url\\(%23maid-subagent\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M21.1%2018.1L21.94%2020.26L24.1%2021.1L21.94%2021.94L21.1%2024.1L20.26%2021.94L18.1%2021.1L20.26%2020.26Z%22%20fill%3D%22%23fffaf0%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-subagent%22%20x1%3D%2221%22%20y1%3D%2214.75%22%20x2%3D%2221%22%20y2%3D%2227.5%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(\"data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Crect%20x%3D%227%22%20y%3D%227%22%20width%3D%2215%22%20height%3D%2216%22%20rx%3D%223%22%20fill%3D%22%238ea5da%22%20fill-opacity%3D%220.9%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M10.5%2018.5L14%2011L17.5%2018.5M12%2015.5H16%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%221.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20transform%3D%22translate(14%2014.75)%20scale(0.9)%20translate(-14%20-14.75)%22%2F%3E%0A%20%20%3Crect%20x%3D%2216%22%20y%3D%2215%22%20width%3D%2213%22%20height%3D%2214%22%20rx%3D%223%22%20fill%3D%22url(%23maid-cot-translation)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M22.5%2018V20M18.5%2020H26.5M24.5%2020C24%2023%2022%2025%2019%2026M20.5%2022C22%2024%2024%2025%2026%2026%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20transform%3D%22translate(22.5%2022)%20scale(0.9)%20translate(-22.5%20-22)%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-cot-translation%22%20x1%3D%2222.5%22%20y1%3D%2215%22%20x2%3D%2222.5%22%20y2%3D%2229%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A\")}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M11.5%2012.5v11M11.5%2019h4.5c4.5%200%208.5-2.5%208.5-6.5%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2211.5%22%20cy%3D%2210.5%22%20r%3D%223.5%22%20fill%3D%22%238ea5da%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2211.5%22%20cy%3D%2225.5%22%20r%3D%223.5%22%20fill%3D%22url\\(%23maid-tool-worktree\\)%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2224.5%22%20cy%3D%2210.5%22%20r%3D%223.5%22%20fill%3D%22%2331498f%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-tool-worktree%22%20x1%3D%2211.5%22%20y1%3D%2222%22%20x2%3D%2211.5%22%20y2%3D%2229%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(\"data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cg%20mask%3D%22url(%23maid-inspector-cutout)%22%3E%0A%20%20%3Crect%20x%3D%227%22%20y%3D%2210%22%20width%3D%2217%22%20height%3D%2215%22%20rx%3D%223%22%20fill%3D%22url(%23maid-inspector)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M10.5%2014.5h7.5M10.5%2018h4.5%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%221.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3C%2Fg%3E%0A%20%20%3Ccircle%20cx%3D%2223%22%20cy%3D%2223%22%20r%3D%224.5%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222.5%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M26.4%2026.4l3.1%203.1%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M11%205L11.7%206.8L13.5%207.5L11.7%208.2L11%2010L10.3%208.2L8.5%207.5L10.3%206.8Z%22%20fill%3D%22%23c5a468%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-inspector%22%20x1%3D%2215.5%22%20y1%3D%2210%22%20x2%3D%2215.5%22%20y2%3D%2225%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3Cmask%20id%3D%22maid-inspector-cutout%22%20maskUnits%3D%22userSpaceOnUse%22%20x%3D%220%22%20y%3D%220%22%20width%3D%2236%22%20height%3D%2236%22%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%2236%22%20height%3D%2236%22%20fill%3D%22%23ffffff%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2223%22%20cy%3D%2223%22%20r%3D%225.75%22%20fill%3D%22%23000000%22%2F%3E%0A%20%20%20%20%3C%2Fmask%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A\")}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M22.2%2022.2l5.3%205.3%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%223.25%22%20stroke-linecap%3D%22butt%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2215.75%22%20cy%3D%2215.75%22%20r%3D%226.5%22%20stroke%3D%22url\\(%23maid-session-search\\)%22%20stroke-width%3D%223.5%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M13%2014.5h5.5M13%2017.5h3.25%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.6%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-session-search%22%20x1%3D%229%22%20y1%3D%229%22%20x2%3D%2222.5%22%20y2%3D%2222.5%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Crect%20x%3D%227%22%20y%3D%229%22%20width%3D%2222%22%20height%3D%2218%22%20rx%3D%224%22%20fill%3D%22url\\(%23maid-terminal\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M12.25%2014.5l3.5%203.5-3.5%203.5%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M18.5%2021.5h5%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-terminal%22%20x1%3D%2218%22%20y1%3D%229%22%20x2%3D%2218%22%20y2%3D%2227%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M18.05%2028.49C12.09%2028.49%207.25%2023.66%207.25%2017.69C13.21%2017.69%2018.05%2022.53%2018.05%2028.49Z%22%20fill%3D%22%238ea5da%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M18.05%206.9C12.09%206.9%207.25%2011.73%207.25%2017.69C13.21%2017.69%2018.05%2012.86%2018.05%206.9Z%22%20fill%3D%22url\\(%23maid-loop\\)%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M18.05%2028.49C24.01%2028.49%2028.85%2023.66%2028.85%2017.69C22.88%2017.69%2018.05%2022.53%2018.05%2028.49Z%22%20fill%3D%22%2331498f%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M18.05%206.9C24.01%206.9%2028.85%2011.73%2028.85%2017.69C22.88%2017.69%2018.05%2012.86%2018.05%206.9Z%22%20fill%3D%22%23c5a468%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2218.05%22%20cy%3D%2217.69%22%20r%3D%221.6%22%20fill%3D%22%23fffaf0%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%220.9%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-loop%22%20x1%3D%2216.8%22%20y1%3D%2216.2%22%20x2%3D%229%22%20y2%3D%228.7%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M10%208H26C27.66%208%2029%209.34%2029%2011V21C29%2022.66%2027.66%2024%2026%2024H15.5L11.6%2027.6C11.2%2028%2010.5%2027.7%2010.5%2027.15V24H10C8.34%2024%207%2022.66%207%2021V11C7%209.34%208.34%208%2010%208Z%22%20fill%3D%22url\\(%23maid-chat-import\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M18%2011.5V17.75M15%2014.75L18%2017.75L21%2014.75%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M14.25%2020.75H21.75%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-chat-import%22%20x1%3D%2218%22%20y1%3D%228%22%20x2%3D%2218%22%20y2%3D%2228%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-timeline\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-timeline\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-timeline\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-timeline\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M10%2010V26%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%3Cg%20fill%3D%22url\\(%23maid-timeline\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2210%22%20cy%3D%2210%22%20r%3D%223%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2210%22%20cy%3D%2218%22%20r%3D%223%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2210%22%20cy%3D%2226%22%20r%3D%223%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2216%22%20y%3D%227.5%22%20width%3D%2212%22%20height%3D%225%22%20rx%3D%222.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2216%22%20y%3D%2215.5%22%20width%3D%228%22%20height%3D%225%22%20rx%3D%222.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2216%22%20y%3D%2223.5%22%20width%3D%2210%22%20height%3D%225%22%20rx%3D%222.5%22%2F%3E%0A%20%20%3C%2Fg%3E%0A%20%20%3Ccircle%20cx%3D%2210%22%20cy%3D%2218%22%20r%3D%221%22%20fill%3D%22%23fffaf0%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-timeline%22%20x1%3D%2218%22%20y1%3D%227%22%20x2%3D%2218%22%20y2%3D%2229%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(\"data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M7%2014h4l7-5v18l-7-5H7a1%201%200%200%201-1-1v-6a1%201%200%200%201%201-1Z%22%20fill%3D%22url(%23maid-read-aloud)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.2%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M22%2014a6%206%200%200%201%200%208%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222.3%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M25.5%2010.5a11%2011%200%200%201%200%2015%22%20stroke%3D%22url(%23maid-read-aloud)%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-read-aloud%22%20x1%3D%220%22%20y1%3D%226%22%20x2%3D%220%22%20y2%3D%2230%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A\")}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(\"data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22m16%2021-1.5%201.5a5%205%200%200%201-7-7l5-5a5%205%200%200%201%207%200%22%20stroke%3D%22url(%23maid-connectors)%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22m20%2015%201.5-1.5a5%205%200%200%201%207%207l-5%205a5%205%200%200%201-7%200%22%20stroke%3D%22url(%23maid-connectors)%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22m14%2022%208-8%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-connectors%22%20x1%3D%220%22%20y1%3D%226%22%20x2%3D%220%22%20y2%3D%2230%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A\")}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M11%206h10l6%206v15a2%202%200%200%201-2%202H11a2%202%200%200%201-2-2V8a2%202%200%200%201%202-2Z%22%20fill%3D%22url\\(%23maid-office-preview\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.2%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M20.5%206v6.5H27%22%20fill%3D%22%23eed49a%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M13.5%2024v-3m4.5%203v-6m4.5%206v-9%22%20stroke%3D%22%23fffaf0%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-office-preview%22%20x1%3D%220%22%20y1%3D%226%22%20x2%3D%220%22%20y2%3D%2230%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M27%2013a10%2010%200%201%200%20.4%209%22%20stroke%3D%22url\\(%23maid-auto-resume\\)%22%20stroke-width%3D%222.8%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M21.5%2013.5H28V7%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222.4%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22m15.5%2013.5%207%204.5-7%204.5Z%22%20fill%3D%22%23526aa8%22%20stroke%3D%22%23526aa8%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-auto-resume%22%20x1%3D%220%22%20y1%3D%226%22%20x2%3D%220%22%20y2%3D%2230%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{--dsh-preset-plugin-icon:url(data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22m24%2010-14%208%2014%208%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cg%20fill%3D%22url\\(%23maid-liveshare\\)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.2%22%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2224%22%20cy%3D%2210%22%20r%3D%224%22%2F%3E%3Ccircle%20cx%3D%2210%22%20cy%3D%2218%22%20r%3D%224%22%2F%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2226%22%20r%3D%224%22%2F%3E%0A%20%20%3C%2Fg%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-liveshare%22%20x1%3D%220%22%20y1%3D%226%22%20x2%3D%220%22%20y2%3D%2230%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A)}body[data-dsh-maid-atelier] [data-plugin-tab=discover] [data-market-entry]>[class$=_icon]:has(>svg[viewBox=\"0 0 36 36\"]),body[data-dsh-maid-atelier] [data-plugin-tab=discover] [data-market-detail]>[class$=_detailHead]>[class$=_icon]:has(>svg[viewBox=\"0 0 36 36\"]){--dsh-preset-plugin-icon:url(\"data:image/svg+xml,%3Csvg%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%20%20%3Cpath%20d%3D%22M15.5%2011.5h4.75a3%203%200%200%201%203%203v4.25M11.5%2015.5v6.5%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2211.5%22%20cy%3D%2211.5%22%20r%3D%224%22%20fill%3D%22url(%23maid-default)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2211.5%22%20cy%3D%2224.75%22%20r%3D%223%22%20fill%3D%22%23c5a468%22%2F%3E%0A%20%20%3Crect%20x%3D%2218.5%22%20y%3D%2218.75%22%20width%3D%229.5%22%20height%3D%229.5%22%20rx%3D%223%22%20fill%3D%22url(%23maid-default)%22%20stroke%3D%22%23c5a468%22%20stroke-width%3D%221.1%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M23.25%2020.75L24.02%2022.73L26%2023.5L24.02%2024.27L23.25%2026.25L22.48%2024.27L20.5%2023.5L22.48%2022.73Z%22%20fill%3D%22%23fffaf0%22%2F%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22maid-default%22%20x1%3D%2218%22%20y1%3D%227.5%22%20x2%3D%2218%22%20y2%3D%2228.25%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%238ea5da%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2331498f%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%3C%2Fsvg%3E%0A\")}body[data-dsh-maid-atelier] [data-plugin-item=shell]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item-detail=shell]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item=agent-loop]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item-detail=agent-loop]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item=subagent]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item-detail=subagent]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item=web-search]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item-detail=web-search]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item=ui-cua]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item-detail=ui-cua]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item=auxiliary-model\\:session-title]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-item-detail=auxiliary-model\\:session-title]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-timeline\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-timeline\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_cardHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon],body[data-dsh-maid-atelier] [data-plugin-tab=discover] [data-market-entry]>[class$=_icon]:has(>svg[viewBox=\"0 0 36 36\"]),body[data-dsh-maid-atelier] [data-plugin-tab=discover] [data-market-detail]>[class$=_detailHead]>[class$=_icon]:has(>svg[viewBox=\"0 0 36 36\"]),body[data-dsh-maid-atelier] [data-plugin-item=shell]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item=agent-loop]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item=subagent]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item=web-search]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item=ui-cua]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item=auxiliary-model\\:session-title]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-timeline\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item-detail=shell]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item-detail=agent-loop]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item-detail=subagent]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item-detail=web-search]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item-detail=ui-cua]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item-detail=auxiliary-model\\:session-title]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-timeline\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_hero]>[class$=_identity]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]{position:relative}body[data-dsh-maid-atelier] [data-plugin-item=shell]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item=agent-loop]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item=subagent]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item=web-search]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item=ui-cua]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-item=auxiliary-model\\:session-title]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-timeline\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_entry]>[class$=_icon],body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_entry]>[class$=_icon]{--dsh-preset-plugin-size:22px}body[data-dsh-maid-atelier] [data-plugin-item=shell]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-item=shell]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-item-detail=shell]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-item-detail=shell]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-item=agent-loop]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-item=agent-loop]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-item-detail=agent-loop]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-item-detail=agent-loop]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-item=subagent]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-item=subagent]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-item-detail=subagent]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-item-detail=subagent]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-item=web-search]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-item=web-search]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-item-detail=web-search]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-item-detail=web-search]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-item=ui-cua]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-item=ui-cua]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-item-detail=ui-cua]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-item-detail=ui-cua]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-item=auxiliary-model\\:session-title]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-item=auxiliary-model\\:session-title]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-item-detail=auxiliary-model\\:session-title]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-item-detail=auxiliary-model\\:session-title]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-timeline\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-timeline\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-timeline\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-timeline\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_cardHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_cardHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]>img,body[data-dsh-maid-atelier] [data-plugin-tab=discover] [data-market-entry]>[class$=_icon]:has(>svg[viewBox=\"0 0 36 36\"])>svg,body[data-dsh-maid-atelier] [data-plugin-tab=discover] [data-market-entry]>[class$=_icon]:has(>svg[viewBox=\"0 0 36 36\"])>img,body[data-dsh-maid-atelier] [data-plugin-tab=discover] [data-market-detail]>[class$=_detailHead]>[class$=_icon]:has(>svg[viewBox=\"0 0 36 36\"])>svg,body[data-dsh-maid-atelier] [data-plugin-tab=discover] [data-market-detail]>[class$=_detailHead]>[class$=_icon]:has(>svg[viewBox=\"0 0 36 36\"])>img,body[data-dsh-maid-atelier] [data-plugin-item=shell]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-item=shell]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-item=agent-loop]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-item=agent-loop]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-item=subagent]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-item=subagent]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-item=web-search]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-item=web-search]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-item=ui-cua]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-item=ui-cua]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-item=auxiliary-model\\:session-title]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-item=auxiliary-model\\:session-title]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-timeline\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-timeline\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_entry]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_entry]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-item-detail=shell]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-item-detail=shell]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-item-detail=agent-loop]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-item-detail=agent-loop]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-item-detail=subagent]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-item-detail=subagent]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-item-detail=web-search]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-item-detail=web-search]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-item-detail=ui-cua]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-item-detail=ui-cua]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-item-detail=auxiliary-model\\:session-title]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-item-detail=auxiliary-model\\:session-title]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-timeline\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-timeline\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>svg,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]>img{visibility:var(--dsh-preset-plugin-native,visible)}body[data-dsh-maid-atelier] [data-plugin-item=shell]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-item-detail=shell]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-item=agent-loop]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-item-detail=agent-loop]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-item=subagent]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-item-detail=subagent]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-item=web-search]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-item-detail=web-search]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-item=ui-cua]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-item-detail=ui-cua]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-item=auxiliary-model\\:session-title]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-item-detail=auxiliary-model\\:session-title]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-timeline\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-timeline\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_cardHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_detailTop]>[class$=_detailHead]>[class$=_cardIcon]:after,body[data-dsh-maid-atelier] [data-plugin-tab=discover] [data-market-entry]>[class$=_icon]:has(>svg[viewBox=\"0 0 36 36\"]):after,body[data-dsh-maid-atelier] [data-plugin-tab=discover] [data-market-detail]>[class$=_detailHead]>[class$=_icon]:has(>svg[viewBox=\"0 0 36 36\"]):after,body[data-dsh-maid-atelier] [data-plugin-item=shell]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-item=agent-loop]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-item=subagent]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-item=web-search]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-item=ui-cua]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-item=auxiliary-model\\:session-title]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-timeline\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-package=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_entry]>[class$=_icon]:after,body[data-dsh-maid-atelier] [data-plugin-item-detail=shell]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-item-detail=agent-loop]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-item-detail=subagent]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-item-detail=web-search]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-item-detail=ui-cua]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-item-detail=auxiliary-model\\:session-title]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-voice-input-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-plugin-market-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-auto-review\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-tool-worktree\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-titles-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-badge-skill-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-codex\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-subagent-claude-code\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-cot-translation-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-forge-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-inspector-profile\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-session-search\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-terminal-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-ralph-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-deepseek-chat-import\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-timeline\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-read-aloud-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-client-ui-connectors\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-office-frame-forwarding-bundle\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-session-auto-resume\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before,body[data-dsh-maid-atelier] [data-plugin-detail=\"@deepseek-ai/dsh-experimental-liveshare\"]>[class$=_hero]>[class$=_identity]>[class$=_icon]:before{content:\"\";display:var(--dsh-preset-plugin-display,none);width:var(--dsh-preset-plugin-size,36px);height:var(--dsh-preset-plugin-size,36px);pointer-events:none;background:var(--dsh-preset-plugin-icon) center/contain no-repeat;margin:auto;position:absolute;inset:0}" }
	} })
});

//# sourceMappingURL=client.js.map