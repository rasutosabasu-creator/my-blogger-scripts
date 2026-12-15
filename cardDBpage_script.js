(function () {
  'use strict';

  /* JSONデータのCDN URL */
  const DATA_URL =
    'https://cdn.jsdelivr.net/gh/rasutosabasu-creator/my-blogger-scripts@main/cardDB.json';

  function escapeHTML(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '\x27');
  }

  function safeURL(value) {
    if (!value) return '';
    const url = String(value).trim();
    return /^https?:\/\//i.test(url) ? escapeHTML(url) : '';
  }

  function formatText(value) {
    if (value === null || value === undefined || value === '') return '';
    return escapeHTML(value)
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\n/g, '<br>');
  }

  function createSubtypes(value) {
    if (!value) return '';
    const subtypes = String(value)
      .split(',')
      .map(function (item) { return item.trim(); })
      .filter(Boolean);

    if (!subtypes.length) return '';
    return subtypes
      .map(function (subtype) {
        return `<span class="gist-card__subtype">${escapeHTML(subtype)}</span>`;
      })
      .join('');
  }

  function createCard(item) {
    const imageURL = safeURL(item.image);
    const stats = [];

    if (item.value !== undefined && item.value !== null && String(item.value).trim() !== '') {
      stats.push(`<div class="gist-card__stat">バリュー：${escapeHTML(item.value)}</div>`);
    }
    if (item.power !== undefined && item.power !== null && String(item.power).trim() !== '') {
      stats.push(`<div class="gist-card__stat">パワー：${escapeHTML(item.power)} (＋${escapeHTML(item.plus)})</div>`);
    }

    const imageHTML = imageURL
      ? `<div class="gist-card__image"><img src="${imageURL}" alt="${escapeHTML(item.名前 || '')}" loading="lazy"></div>`
      : '';
    const typeHTML = item.type
      ? `<div class="gist-card__type">カードタイプ：${escapeHTML(item.type)}</div>`
      : '';
    const subtypeHTML = item.subtype
      ? `<div class="gist-card__subtypes">サブタイプ：${createSubtypes(item.subtype)}</div>`
      : '';
    const ruletextHTML = item.ruletext
      ? `<div class="gist-card__ruletext">${formatText(item.ruletext)}</div>`
      : '';
    const limitedHTML = item.limited
      ? `<div class="gist-card__limited"><i class="fas fa-exclamation-circle"></i> ${formatText(item.limited)}</div>`
      : '';
    const setHTML = item.set
      ? `<div class="gist-card__ruling"><div class="gist-card__stat">収録セット</div><div class="gist-card__ruling-content">${formatText(item.set)}</div></div>`
      : '';
    const rulingHTML = item.ruling
      ? `<div class="gist-card__ruling"><div class="gist-card__stat">裁定情報</div><div class="gist-card__ruling-content">${formatText(item.ruling)}</div></div>`
      : '';
    const materialHTML = item.material
      ? `<div class="gist-card__ruling"><div class="gist-card__stat">使用素材</div><div class="gist-card__ruling-content">${formatText(item.material)}</div></div>`
      : '';
    const illustratorHTML = item.illustrator
      ? `<div class="gist-card__illustrator">Illust：${escapeHTML(item.illustrator)}</div>`
      : '';

    let changeButtonHtml = '';
    if (item.change) {
      const safeChangeUrl = escapeHTML(item.change);
      changeButtonHtml = `<button type="button" class="gist-card-copy" onclick="location.href='${safeChangeUrl}'">変身前／後を表示する</button>`;
    }

    return `
      <div class="gist-card-container" data-card-id="${escapeHTML(item.ID)}">
        <div class="gist-card__inner">
          ${imageHTML}
          <div class="gist-card__content">
            <h2 class="gist-card__name">
              <div class="cardname_main">${escapeHTML(item.名前 || '')}</div>
              <div class="cardname_ruby">${escapeHTML(item.ruby || '')}</div>
            </h2>
            ${item.description ? `<p class="gist-card__description">${formatText(item.description)}</p>` : ''}
            ${illustratorHTML}
            ${limitedHTML}
            ${typeHTML}
            ${subtypeHTML}
            ${stats.length ? `<div class="gist-card__stats">${stats.join('')}</div>` : ''}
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

  /* JSON取得（一度取得したらメモリに保持して高速切り替え） */
  let cachedData = null;

  async function fetchData() {
    if (cachedData) return cachedData;

    const response = await fetch(DATA_URL + '?t=' + Date.now(), { cache: 'no-store' });
    if (!response.ok) {
      throw new Error('JSONの取得に失敗しました (HTTP ' + response.status + ')');
    }
    const json = await response.json();
    if (!Array.isArray(json)) {
      throw new Error('JSONデータが配列ではありません');
    }
    cachedData = json;
    return json;
  }

  /* カード描画 */
  async function renderCard(targetId) {
    const container = document.querySelector('.gist-card-container[data-card-id]');
    if (!container) return false;

    let data;
    try {
      data = await fetchData();
    } catch (error) {
      console.error(error);
      alert('カードデータの読み込みに失敗しました。通信状況やJSONのURLを確認してください。');
      return false;
    }

    const currentId = targetId !== undefined && targetId !== null ? targetId : container.dataset.cardId;
    const item = data.find(function (d) {
      return String(d.ID) === String(currentId);
    });

    if (!item) return false;

    container.outerHTML = createCard(item);
    return true;
  }

  /* イベント設定 */
  function setupEvents() {
    const idInput = document.getElementById('gistCardIdInput');
    const switchButton = document.getElementById('gistCardSwitchButton');
    const copyButton = document.getElementById('gistCardCopyButton');

    async function handleSwitch() {
      if (!idInput) return;
      const newId = idInput.value.trim();
      if (!newId) {
        alert('カードIDを入力してください。');
        idInput.focus();
        return;
      }

      const originalText = switchButton ? switchButton.textContent : '';
      if (switchButton) switchButton.textContent = '読込中...';

      const success = await renderCard(newId);

      if (switchButton) switchButton.textContent = originalText;

      if (!success) {
        alert('ID「' + newId + '」のカードが見つかりませんでした。');
        idInput.focus();
      }
    }

    if (switchButton) {
      switchButton.addEventListener('click', handleSwitch);
    }

    if (idInput) {
      idInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleSwitch();
        }
      });
    }

    if (copyButton) {
      copyButton.addEventListener('click', async function () {
        const target = document.querySelector('.regenerateHTML');
        if (!target) return;

        const originalText = copyButton.textContent;
        try {
          const htmlToCopy = target.innerHTML.trim();
          await navigator.clipboard.writeText(htmlToCopy);
          copyButton.textContent = 'コピーしました！';
        } catch (error) {
          console.error('HTMLのコピーに失敗しました:', error);
          copyButton.textContent = 'コピーに失敗しました';
        }

        setTimeout(function () {
          copyButton.textContent = originalText;
        }, 2000);
      });
    }
  }

  function init() {
    renderCard();
    setupEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
