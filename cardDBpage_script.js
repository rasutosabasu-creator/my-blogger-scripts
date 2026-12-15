(function () {

  'use strict';

  /* =========================================================
     読み込みJSON設定
     ========================================================= */
  const DATA_URL =
    'https://githubusercontent.com';

  /* =========================================================
     HTMLエスケープ（構文エラー修正済み）
     ========================================================= */
  function escapeHTML(value) {
    if (value === null || value === undefined) {
      return '';
    }

    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /* =========================================================
     URL安全化
     ========================================================= */
  function safeURL(value) {
    if (!value) {
      return '';
    }

    const url = String(value).trim();

    if (/^https?:\/\//i.test(url)) {
      return escapeHTML(url);
    }

    return '';
  }

  /* =========================================================
     改行処理
     ========================================================= */
  function formatText(value) {
    if (
      value === null ||
      value === undefined ||
      value === ''
    ) {
      return '';
    }

    return escapeHTML(value)
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\n/g, '<br>');
  }

  /* =========================================================
     サブタイプ生成
     ========================================================= */
  function createSubtypes(value) {
    if (!value) {
      return '';
    }

    const subtypes = String(value)
      .split(',')
      .map(function (item) {
        return item.trim();
      })
      .filter(Boolean);

    if (!subtypes.length) {
      return '';
    }

    return subtypes
      .map(function (subtype) {
        return `
          <span class="gist-card__subtype">
            ${escapeHTML(subtype)}
          </span>
        `;
      })
      .join('');
  }

  /* =========================================================
     カード生成
     ========================================================= */
  function createCard(item) {
    const imageURL = safeURL(item.image);

    const stats = [];

    if (
      item.value !== undefined &&
      item.value !== null &&
      String(item.value).trim() !== ''
    ) {
      stats.push(`
        <div class="gist-card__stat">
          バリュー：${escapeHTML(item.value)}
        </div>
      `);
    }

    if (
      item.power !== undefined &&
      item.power !== null &&
      String(item.power).trim() !== ''
    ) {
      stats.push(`
        <div class="gist-card__stat">
          パワー：${escapeHTML(item.power)} (＋${escapeHTML(item.plus)})
        </div>
      `);
    }

    const imageHTML = imageURL
      ? `
        <div class="gist-card__image">
          <img
            src="${imageURL}"
            alt="${escapeHTML(item.名前 || '')}"
            loading="lazy"
          >
        </div>
      `
      : '';

    const typeHTML = item.type
      ? `
        <div class="gist-card__type">
          カードタイプ：${escapeHTML(item.type)}
        </div>
      `
      : '';

    const subtypeHTML = item.subtype
      ? `
        <div class="gist-card__subtypes">
          サブタイプ：${createSubtypes(item.subtype)}
        </div>
      `
      : '';

    const ruletextHTML = item.ruletext
      ? `
        <div class="gist-card__ruletext">
          ${formatText(item.ruletext)}
        </div>
      `
      : '';

    const limitedHTML = item.limited
      ? `
        <div class="gist-card__limited">
          <i class="fas fa-exclamation-circle"></i> ${formatText(item.limited)}
        </div>
      `
      : '';

    const setHTML = item.set
      ? `
        <div class="gist-card__ruling">
          <div class="gist-card__stat">収録セット</div>
          <div class="gist-card__ruling-content">
            ${formatText(item.set)}
          </div>
        </div>
      `
      : '';

    const rulingHTML = item.ruling
      ? `
        <div class="gist-card__ruling">
          <div class="gist-card__stat">裁定情報</div>
          <div class="gist-card__ruling-content">
            ${formatText(item.ruling)}
          </div>
        </div>
      `
      : '';

    const materialHTML = item.material
      ? `
        <div class="gist-card__ruling">
          <div class="gist-card__stat">使用素材</div>
          <div class="gist-card__ruling-content">
            ${formatText(item.material)}
          </div>
        </div>
      `
      : '';

    const illustratorHTML = item.illustrator
      ? `
        <div class="gist-card__illustrator">
          Illust：${escapeHTML(item.illustrator)}
        </div>
      `
      : '';

    let changeButtonHtml = '';

    if (item.change) {
      const safeChangeUrl = escapeHTML(item.change);

      changeButtonHtml = `
        <button type="button" class="gist-card-copy" onclick="location.href='${safeChangeUrl}'">
          変身前／後を表示する
        </button>
      `;
    }

    return `
      <div
        class="gist-card-container"
        data-card-id="${escapeHTML(item.ID)}"
      >
        <div class="gist-card__inner">
          ${imageHTML}
          <div class="gist-card__content">
            <h2 class="gist-card__name">
              <div class="cardname_main">${escapeHTML(item.名前 || '')}</div>
              <div class="cardname_ruby">${escapeHTML(item.ruby || '')}</div>
            </h2>
            ${
              item.description
                ? `
                  <p class="gist-card__description">
                    ${formatText(item.description)}
                  </p>
                `
                : ''
            }
            ${illustratorHTML}
            ${limitedHTML}
            ${typeHTML}
            ${subtypeHTML}
            ${
              stats.length
                ? `
                  <div class="gist-card__stats">
                    ${stats.join('')}
                  </div>
                `
                : ''
            }
            ${ruletextHTML}
            ${changeButtonHtml}
            ${setHTML}
            ${rulingHTML}
            ${materialHTML}
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================
     JSON取得
     ========================================================= */
  async function fetchData() {
    const response = await fetch(
      DATA_URL + '?t=' + Date.now(),
      {
        cache: 'no-store'
      }
    );

    if (!response.ok) {
      throw new Error(
        'データの取得に失敗しました。HTTP status: ' +
        response.status
      );
    }

    return await response.json();
  }

  /* =========================================================
     データ読み込み
     ========================================================= */
  async function loadData(targetId) {
    let containers;

    if (targetId !== undefined && targetId !== null) {
      const container =
        document.querySelector(
          '.gist-card-container[data-card-id]'
        );

      containers = container
        ? [container]
        : [];
    } else {
      containers =
        Array.from(
          document.querySelectorAll(
            '.gist-card-container[data-card-id]'
          )
        );
    }

    if (!containers.length) {
      return false;
    }

    let data;

    try {
      data = await fetchData();
    } catch (error) {
      console.error(
        'jsonデータの取得に失敗しました。',
        error
      );
      return false;
    }

    if (!Array.isArray(data)) {
      console.error(
        'jsonのJSONデータが配列ではありません。'
      );
      return false;
    }

    let updated = false;

    containers.forEach(function (container) {
      const currentId =
        targetId !== undefined && targetId !== null
          ? targetId
          : container.dataset.cardId;

      const item = data.find(function (item) {
        return String(item.ID) === String(currentId);
      });

      if (!item) {
        console.warn(
          '指定されたIDのデータが見つかりません:',
          currentId
        );
        return;
      }

      container.outerHTML =
        createCard(item);

      updated = true;
    });

    return updated;
  }

  /* =========================================================
     初期化
     ========================================================= */
  function initialize() {
    loadData();
  }

  if (
    document.readyState === 'loading'
  ) {
    document.addEventListener(
      'DOMContentLoaded',
      initialize
    );
  } else {
    initialize();
  }

  window.loadCardData = loadData;

})();
