/* OM HAUS motion layer v2 (2026-12-15)
   昨日のサンプル（ORU）寄りに派手にした版。
   HTMLは変えず、イントロ幕・巨大タイトル・マーキー帯はJSが差し込む。
   既存のjQuery / slick / inview には触らない。 */

(function () {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.registerPlugin(ScrollTrigger);

  /* 0. 読み込み中アニメーション：
        緑の幕にロゴが1文字ずつ出て、％とバーが進み、
        ページの読み込み完了（最低1.4秒）で幕が上へ抜ける */
  var intro = document.createElement("div");
  intro.className = "motion-intro";
  intro.innerHTML =
    '<div class="motion-intro__inner">' +
    '<div class="motion-intro__logo"><img src="img/logo_pink.png" alt="OM HAUS"></div>' +
    '<div class="motion-intro__bar"><div class="motion-intro__bar-fill"></div></div>' +
    '<div class="motion-intro__percent">0%</div>' +
    "</div>";
  document.body.appendChild(intro);
  document.body.style.overflow = "hidden";

  var percentEl = intro.querySelector(".motion-intro__percent");
  var progress = { value: 0 };
  var loaded = false;
  window.addEventListener("load", function () { loaded = true; });
  if (document.readyState === "complete") loaded = true;

  gsap.from(".motion-intro__logo img", {
    y: 40,
    opacity: 0,
    scale: 0.92,
    duration: 0.8,
    ease: "power4.out"
  });

  gsap.to(progress, {
    value: 90,
    duration: 1.4,
    ease: "power2.out",
    onUpdate: function () {
      percentEl.textContent = Math.round(progress.value) + "%";
      gsap.set(".motion-intro__bar-fill", { scaleX: progress.value / 100 });
    },
    onComplete: function () {
      var wait = setInterval(function () {
        if (!loaded) return;
        clearInterval(wait);
        gsap.to(progress, {
          value: 100,
          duration: 0.4,
          ease: "power2.out",
          onUpdate: function () {
            percentEl.textContent = Math.round(progress.value) + "%";
            gsap.set(".motion-intro__bar-fill", { scaleX: progress.value / 100 });
          },
          onComplete: function () {
            gsap.timeline()
              .to(".motion-intro__inner", { yPercent: -30, opacity: 0, duration: 0.4, ease: "power2.in" })
              .to(intro, { yPercent: -100, duration: 0.8, ease: "power4.inOut" }, "-=0.1")
              .add(function () {
                intro.style.display = "none";
                document.body.style.overflow = "";
                ScrollTrigger.refresh();
              });
          }
        });
      }, 100);
    }
  });

  /* 1. ヒーロー：画面に固定したまま写真が大きくズームし、
        巨大タイトルが差分ブレンドで重なって開く */
  var hero = document.querySelector(".hero");
  if (hero) {
    var title = document.createElement("div");
    title.className = "motion-hero-title";
    title.textContent = "PRINTED BY HANDED.";
    hero.appendChild(title);

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "+=120%",
        scrub: true,
        pin: true
      }
    });
    tl.fromTo(
      ".herobg img, .herobgsp img",
      { scale: 1.05 },
      { scale: 1.7, ease: "none" },
      0
    )
      .fromTo(
        title,
        { scale: 0.6, opacity: 0, letterSpacing: "0.2em" },
        { scale: 1.15, opacity: 1, letterSpacing: "0em", ease: "none" },
        0
      )
      .to(title, { scale: 2.2, opacity: 0, ease: "none" }, 0.75);
  }

  /* 2. キャッチコピー：画面いっぱいから通常サイズへ締まる */
  gsap.from(".copy h2", {
    scale: 2.4,
    opacity: 0,
    transformOrigin: "left center",
    duration: 1.2,
    ease: "power4.out",
    scrollTrigger: { trigger: ".about", start: "top 75%" }
  });

  gsap.from(".about .abouttext, .aboutsp .abouttext", {
    y: 60,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: { trigger: ".about, .aboutsp", start: "top 70%" }
  });

  /* 3. 傾いたオレンジのマーキー帯をメニューの前に差し込む */
  var menu = document.querySelector(".menu, .menusp");
  if (menu) {
    var marquee = document.createElement("div");
    marquee.className = "motion-marquee";
    marquee.innerHTML =
      '<div class="motion-marquee__track">' +
      '<span class="motion-marquee__item">SILKSCREEN PRINTING — OM HAUS — </span>' +
      '<span class="motion-marquee__item">SILKSCREEN PRINTING — OM HAUS — </span>' +
      "</div>";
    menu.parentNode.insertBefore(marquee, menu);

    gsap.to(".motion-marquee__track", {
      xPercent: -50,
      duration: 14,
      ease: "none",
      repeat: -1
    });
  }

  /* 4. メニュー画像：クリップで開きながらパララックス */
  gsap.utils.toArray(".menu-img").forEach(function (img) {
    gsap.fromTo(
      img,
      { clipPath: "inset(0 0 100% 0)", scale: 1.3 },
      {
        clipPath: "inset(0 0 0% 0)",
        scale: 1.12,
        duration: 1.2,
        ease: "power4.out",
        scrollTrigger: { trigger: img, start: "top 85%" }
      }
    );
    gsap.fromTo(
      img,
      { yPercent: -4 },
      {
        yPercent: 4,
        ease: "none",
        scrollTrigger: {
          trigger: img,
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      }
    );
  });

  /* 5. セクション見出し：巨大化しながら滑り込む */
  gsap.utils.toArray(".onlinestore h4, .access h4").forEach(function (h) {
    gsap.from(h, {
      xPercent: -30,
      scale: 1.8,
      opacity: 0,
      transformOrigin: "left center",
      duration: 1,
      ease: "power4.out",
      scrollTrigger: { trigger: h, start: "top 85%" }
    });
  });

  /* 6. 背景色がセクションごとに切り替わる */
  gsap.to("body", {
    backgroundColor: "#043a05",
    ease: "none",
    scrollTrigger: {
      trigger: ".onlinestore",
      start: "top 60%",
      end: "top 20%",
      scrub: true
    }
  });
  gsap.to("body", {
    backgroundColor: "#ffffff",
    ease: "none",
    scrollTrigger: {
      trigger: ".access",
      start: "top 60%",
      end: "top 20%",
      scrub: true
    }
  });

  /* 7. フッターロゴ：大きく回りながら現れる */
  gsap.from(".footerlogo img", {
    scale: 0.5,
    rotation: -8,
    opacity: 0,
    duration: 1.1,
    ease: "back.out(1.6)",
    scrollTrigger: { trigger: "footer", start: "top 85%" }
  });
})();
