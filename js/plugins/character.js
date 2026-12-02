(() => {
  'use strict';

  /**
   * 短足ドット絵キャラクター 全26体セット (A〜Z)
   * 規格: 24x24px ベース (ジャンプ余白込み viewBox="0 -6 24 30")
   */
  const COMMON_PARTS = {
    shadow: `<rect class="shadow" x="7" y="22" width="10" height="1" fill="#000000" opacity="0.25"/>`,
    legL: `<rect x="8" y="20" width="3" height="1" fill="#222222"/><rect x="7" y="21" width="4" height="1" fill="#222222"/>`,
    legR: `<rect x="13" y="20" width="3" height="1" fill="#222222"/><rect x="13" y="21" width="4" height="1" fill="#222222"/>`
  };

  const CHARA_ANIMATION_CSS = `
    .walk .upper-body { animation: walk-body 0.44s steps(1, end) infinite; }
    .walk .leg-l      { animation: walk-leg-l 0.44s steps(1, end) infinite; }
    .walk .leg-r      { animation: walk-leg-r 0.44s steps(1, end) infinite; }
    @keyframes walk-body {
      0%, 50%  { transform: translate(0px, 0px); }
      25%, 75% { transform: translate(0px, -1px); }
    }
    @keyframes walk-leg-l {
      0%            { transform: translate(0px, -1px); }
      25%, 50%, 75% { transform: translate(0px, 0px); }
    }
    @keyframes walk-leg-r {
      0%, 25%, 75% { transform: translate(0px, 0px); }
      50%          { transform: translate(0px, -1px); }
    }
    .jump .upper-body { animation: jump-body 0.65s steps(1, end) infinite; }
    .jump .leg-l      { animation: jump-leg-l 0.65s steps(1, end) infinite; }
    .jump .leg-r      { animation: jump-leg-r 0.65s steps(1, end) infinite; }
    .jump .shadow     { animation: jump-shadow 0.65s steps(1, end) infinite; }
    @keyframes jump-body {
      0%, 100% { transform: translate(0px, 0px); }
      15%, 88% { transform: translate(0px, 1px); }
      32%, 74% { transform: translate(0px, -3px); }
      50%      { transform: translate(0px, -6px); }
    }
    @keyframes jump-leg-l {
      0%, 88%, 100% { transform: translate(0px, 0px); }
      15%           { transform: translate(-1px, 0px); }
      32%, 74%      { transform: translate(1px, -2px); }
      50%           { transform: translate(1px, -5px); }
    }
    @keyframes jump-leg-r {
      0%, 88%, 100% { transform: translate(0px, 0px); }
      15%           { transform: translate(1px, 0px); }
      32%, 74%      { transform: translate(-1px, -2px); }
      50%           { transform: translate(-1px, -5px); }
    }
    @keyframes jump-shadow {
      0%, 15%, 88%, 100% { opacity: 0.25; }
      32%, 50%, 74%      { opacity: 0.10; }
    }
  `;

  function makeTorso(shirt) {
    return `
      <rect x="6" y="15" width="1" height="1" fill="#222222"/>
      <rect x="7" y="15" width="10" height="1" fill="${shirt}"/>
      <rect x="17" y="15" width="1" height="1" fill="#222222"/>
      <rect x="5" y="16" width="2" height="1" fill="#222222"/>
      <rect x="7" y="16" width="10" height="1" fill="${shirt}"/>
      <rect x="17" y="16" width="2" height="1" fill="#222222"/>
      <rect x="5" y="17" width="1" height="2" fill="#222222"/>
      <rect x="6" y="17" width="1" height="1" fill="${shirt}"/>
      <rect x="6" y="18" width="1" height="1" fill="#FFE0B2"/>
      <rect x="7" y="17" width="1" height="2" fill="#222222"/>
      <rect x="8" y="17" width="8" height="2" fill="${shirt}"/>
      <rect x="16" y="17" width="1" height="2" fill="#222222"/>
      <rect x="17" y="17" width="1" height="1" fill="${shirt}"/>
      <rect x="17" y="18" width="1" height="1" fill="#FFE0B2"/>
      <rect x="18" y="17" width="1" height="2" fill="#222222"/>
      <rect x="6" y="19" width="12" height="1" fill="#222222"/>
    `;
  }

  function makeStandardHead(hair) {
    return `
      <rect x="8" y="2" width="8" height="1" fill="#222222"/>
      <rect x="6" y="3" width="2" height="1" fill="#222222"/>
      <rect x="8" y="3" width="8" height="1" fill="${hair}"/>
      <rect x="16" y="3" width="2" height="1" fill="#222222"/>
      <rect x="5" y="4" width="1" height="1" fill="#222222"/>
      <rect x="6" y="4" width="12" height="1" fill="${hair}"/>
      <rect x="18" y="4" width="1" height="1" fill="#222222"/>
      <rect x="4" y="5" width="1" height="1" fill="#222222"/>
      <rect x="5" y="5" width="14" height="1" fill="${hair}"/>
      <rect x="19" y="5" width="1" height="1" fill="#222222"/>
      <rect x="4" y="6" width="1" height="7" fill="#222222"/>
      <rect x="19" y="6" width="1" height="7" fill="#222222"/>
      <rect x="5" y="6" width="14" height="7" fill="#FFE0B2"/>
      <rect x="5" y="13" width="1" height="1" fill="#222222"/>
      <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
      <rect x="18" y="13" width="1" height="1" fill="#222222"/>
      <rect x="6" y="14" width="12" height="1" fill="#222222"/>
    `;
  }

  const CHARA_SET = {
    A: {
      id: "A",
      name: "スタンダード",
      palette: { hair: "#4A3525", shirt: "#457B9D" },
      upper: makeStandardHead("#4A3525") + `
        <rect x="5" y="6" width="2" height="1" fill="#4A3525"/>
        <rect x="9" y="6" width="4" height="1" fill="#4A3525"/>
        <rect x="17" y="6" width="2" height="1" fill="#4A3525"/>
        <rect x="5" y="7" width="1" height="1" fill="#4A3525"/>
        <rect x="18" y="7" width="1" height="1" fill="#4A3525"/>
        <rect x="7" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="8" y="8" width="1" height="1" fill="#222222"/>
        <rect x="7" y="9" width="2" height="1" fill="#222222"/>
        <rect x="15" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="16" y="8" width="1" height="1" fill="#222222"/>
        <rect x="15" y="9" width="2" height="1" fill="#222222"/>
        <rect x="6" y="10" width="2" height="1" fill="#FF9AA2"/>
        <rect x="16" y="10" width="2" height="1" fill="#FF9AA2"/>
        <rect x="10" y="11" width="1" height="1" fill="#222222"/>
        <rect x="13" y="11" width="1" height="1" fill="#222222"/>
        <rect x="11" y="12" width="2" height="1" fill="#222222"/>
      ` + makeTorso("#457B9D")
    },
    B: {
      id: "B",
      name: "ツンツン元気",
      palette: { hair: "#F4A261", shirt: "#E63946" },
      upper: `
        <rect x="7" y="1" width="1" height="1" fill="#222222"/>
        <rect x="11" y="1" width="2" height="1" fill="#222222"/>
        <rect x="16" y="1" width="1" height="1" fill="#222222"/>
        <rect x="6" y="2" width="1" height="1" fill="#222222"/>
        <rect x="7" y="2" width="1" height="1" fill="#F4A261"/>
        <rect x="8" y="2" width="3" height="1" fill="#222222"/>
        <rect x="11" y="2" width="2" height="1" fill="#F4A261"/>
        <rect x="13" y="2" width="3" height="1" fill="#222222"/>
        <rect x="16" y="2" width="1" height="1" fill="#F4A261"/>
        <rect x="17" y="2" width="1" height="1" fill="#222222"/>
        <rect x="5" y="3" width="1" height="1" fill="#222222"/>
        <rect x="6" y="3" width="12" height="1" fill="#F4A261"/>
        <rect x="18" y="3" width="1" height="1" fill="#222222"/>
        <rect x="4" y="4" width="1" height="2" fill="#222222"/>
        <rect x="5" y="4" width="14" height="2" fill="#F4A261"/>
        <rect x="19" y="4" width="1" height="2" fill="#222222"/>
        <rect x="4" y="6" width="1" height="7" fill="#222222"/>
        <rect x="19" y="6" width="1" height="7" fill="#222222"/>
        <rect x="5" y="6" width="14" height="7" fill="#FFE0B2"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="5" y="6" width="2" height="1" fill="#F4A261"/>
        <rect x="9" y="6" width="3" height="1" fill="#F4A261"/>
        <rect x="14" y="6" width="2" height="1" fill="#F4A261"/>
        <rect x="18" y="6" width="1" height="1" fill="#F4A261"/>
        <rect x="5" y="7" width="1" height="1" fill="#F4A261"/>
        <rect x="10" y="7" width="1" height="1" fill="#F4A261"/>
        <rect x="18" y="7" width="1" height="1" fill="#F4A261"/>
        <rect x="7" y="7" width="1" height="1" fill="#FFFFFF"/>
        <rect x="8" y="7" width="1" height="1" fill="#222222"/>
        <rect x="7" y="8" width="2" height="2" fill="#222222"/>
        <rect x="15" y="7" width="1" height="1" fill="#FFFFFF"/>
        <rect x="16" y="7" width="1" height="1" fill="#222222"/>
        <rect x="15" y="8" width="2" height="2" fill="#222222"/>
        <rect x="6" y="10" width="2" height="1" fill="#FF9AA2"/>
        <rect x="16" y="10" width="2" height="1" fill="#FF9AA2"/>
        <rect x="10" y="11" width="4" height="1" fill="#222222"/>
        <rect x="10" y="12" width="1" height="1" fill="#222222"/>
        <rect x="11" y="12" width="2" height="1" fill="#E63946"/>
        <rect x="13" y="12" width="1" height="1" fill="#222222"/>
      ` + makeTorso("#E63946")
    },
    C: {
      id: "C",
      name: "ボブジト目",
      palette: { hair: "#2B2D42", shirt: "#6D597A" },
      upper: `
        <rect x="7" y="2" width="10" height="1" fill="#222222"/>
        <rect x="5" y="3" width="2" height="1" fill="#222222"/>
        <rect x="7" y="3" width="10" height="1" fill="#2B2D42"/>
        <rect x="17" y="3" width="2" height="1" fill="#222222"/>
        <rect x="4" y="4" width="1" height="1" fill="#222222"/>
        <rect x="5" y="4" width="14" height="1" fill="#2B2D42"/>
        <rect x="19" y="4" width="1" height="1" fill="#222222"/>
        <rect x="3" y="5" width="1" height="1" fill="#222222"/>
        <rect x="4" y="5" width="16" height="1" fill="#2B2D42"/>
        <rect x="20" y="5" width="1" height="1" fill="#222222"/>
        <rect x="6" y="6" width="12" height="8" fill="#FFE0B2"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="6" y="6" width="12" height="2" fill="#2B2D42"/>
        <rect x="3" y="6" width="1" height="7" fill="#222222"/>
        <rect x="4" y="6" width="2" height="7" fill="#2B2D42"/>
        <rect x="6" y="8" width="1" height="5" fill="#222222"/>
        <rect x="4" y="13" width="2" height="1" fill="#222222"/>
        <rect x="20" y="6" width="1" height="7" fill="#222222"/>
        <rect x="18" y="6" width="2" height="7" fill="#2B2D42"/>
        <rect x="17" y="8" width="1" height="5" fill="#222222"/>
        <rect x="18" y="13" width="2" height="1" fill="#222222"/>
        <rect x="7" y="9" width="3" height="1" fill="#222222"/>
        <rect x="14" y="9" width="3" height="1" fill="#222222"/>
        <rect x="11" y="12" width="2" height="1" fill="#222222"/>
      ` + makeTorso("#6D597A")
    },
    D: {
      id: "D",
      name: "お団子おっとり",
      palette: { hair: "#A98467", shirt: "#52B788" },
      upper: `
        <rect x="10" y="0" width="4" height="1" fill="#222222"/>
        <rect x="9" y="1" width="1" height="1" fill="#222222"/>
        <rect x="10" y="1" width="4" height="1" fill="#A98467"/>
        <rect x="14" y="1" width="1" height="1" fill="#222222"/>
        <rect x="7" y="2" width="3" height="1" fill="#222222"/>
        <rect x="10" y="2" width="4" height="1" fill="#A98467"/>
        <rect x="14" y="2" width="3" height="1" fill="#222222"/>
        <rect x="6" y="3" width="1" height="1" fill="#222222"/>
        <rect x="7" y="3" width="10" height="1" fill="#A98467"/>
        <rect x="17" y="3" width="1" height="1" fill="#222222"/>
        <rect x="5" y="4" width="1" height="1" fill="#222222"/>
        <rect x="6" y="4" width="12" height="1" fill="#A98467"/>
        <rect x="18" y="4" width="1" height="1" fill="#222222"/>
        <rect x="4" y="5" width="1" height="1" fill="#222222"/>
        <rect x="5" y="5" width="14" height="1" fill="#A98467"/>
        <rect x="19" y="5" width="1" height="1" fill="#222222"/>
        <rect x="4" y="6" width="1" height="7" fill="#222222"/>
        <rect x="19" y="6" width="1" height="7" fill="#222222"/>
        <rect x="5" y="6" width="14" height="7" fill="#FFE0B2"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="5" y="6" width="3" height="1" fill="#A98467"/>
        <rect x="10" y="6" width="4" height="1" fill="#A98467"/>
        <rect x="16" y="6" width="3" height="1" fill="#A98467"/>
        <rect x="7" y="8" width="1" height="1" fill="#7F5539"/>
        <rect x="16" y="8" width="1" height="1" fill="#7F5539"/>
        <rect x="8" y="9" width="1" height="1" fill="#222222"/>
        <rect x="15" y="9" width="1" height="1" fill="#222222"/>
        <rect x="6" y="10" width="2" height="1" fill="#FF9AA2"/>
        <rect x="16" y="10" width="2" height="1" fill="#FF9AA2"/>
        <rect x="11" y="12" width="1" height="1" fill="#222222"/>
      ` + makeTorso("#52B788")
    },
    E: {
      id: "E",
      name: "スキンヘッド眼鏡",
      palette: { hair: "#FFE0B2", shirt: "#3D405B" },
      upper: makeStandardHead("#FFE0B2") + `
        <rect x="14" y="4" width="2" height="1" fill="#FFF8E7"/>
        <rect x="15" y="5" width="1" height="1" fill="#FFF8E7"/>
        <rect x="6" y="6" width="4" height="1" fill="#222222"/>
        <rect x="14" y="6" width="4" height="1" fill="#222222"/>
        <rect x="6" y="7" width="4" height="1" fill="#222222"/>
        <rect x="14" y="7" width="4" height="1" fill="#222222"/>
        <rect x="6" y="8" width="1" height="2" fill="#222222"/>
        <rect x="7" y="8" width="2" height="2" fill="#FFFFFF"/>
        <rect x="8" y="9" width="1" height="1" fill="#222222"/>
        <rect x="9" y="8" width="1" height="2" fill="#222222"/>
        <rect x="10" y="8" width="4" height="1" fill="#222222"/>
        <rect x="14" y="8" width="1" height="2" fill="#222222"/>
        <rect x="15" y="8" width="2" height="2" fill="#FFFFFF"/>
        <rect x="15" y="9" width="1" height="1" fill="#222222"/>
        <rect x="17" y="8" width="1" height="2" fill="#222222"/>
        <rect x="6" y="10" width="4" height="1" fill="#222222"/>
        <rect x="14" y="10" width="4" height="1" fill="#222222"/>
        <rect x="10" y="12" width="4" height="1" fill="#222222"/>
      ` + makeTorso("#3D405B")
    },
    F: {
      id: "F",
      name: "アフロ陽気",
      palette: { hair: "#3D2314", shirt: "#E9C46A" },
      upper: `
        <rect x="6" y="1" width="12" height="1" fill="#222222"/>
        <rect x="4" y="2" width="2" height="1" fill="#222222"/>
        <rect x="6" y="2" width="12" height="1" fill="#3D2314"/>
        <rect x="18" y="2" width="2" height="1" fill="#222222"/>
        <rect x="3" y="3" width="1" height="1" fill="#222222"/>
        <rect x="4" y="3" width="16" height="1" fill="#3D2314"/>
        <rect x="20" y="3" width="1" height="1" fill="#222222"/>
        <rect x="2" y="4" width="1" height="3" fill="#222222"/>
        <rect x="3" y="4" width="18" height="3" fill="#3D2314"/>
        <rect x="21" y="4" width="1" height="3" fill="#222222"/>
        <rect x="3" y="7" width="1" height="1" fill="#222222"/>
        <rect x="4" y="7" width="16" height="1" fill="#3D2314"/>
        <rect x="20" y="7" width="1" height="1" fill="#222222"/>
        <rect x="4" y="8" width="1" height="5" fill="#222222"/>
        <rect x="19" y="8" width="1" height="5" fill="#222222"/>
        <rect x="5" y="7" width="14" height="6" fill="#FFE0B2"/>
        <rect x="5" y="7" width="2" height="1" fill="#3D2314"/>
        <rect x="17" y="7" width="2" height="1" fill="#3D2314"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="8" y="8" width="1" height="1" fill="#222222"/>
        <rect x="7" y="9" width="1" height="1" fill="#222222"/>
        <rect x="9" y="9" width="1" height="1" fill="#222222"/>
        <rect x="15" y="8" width="1" height="1" fill="#222222"/>
        <rect x="14" y="9" width="1" height="1" fill="#222222"/>
        <rect x="16" y="9" width="1" height="1" fill="#222222"/>
        <rect x="9" y="11" width="6" height="1" fill="#222222"/>
        <rect x="10" y="12" width="1" height="1" fill="#222222"/>
        <rect x="11" y="12" width="2" height="1" fill="#E63946"/>
        <rect x="13" y="12" width="1" height="1" fill="#222222"/>
      ` + makeTorso("#E9C46A")
    },
    G: {
      id: "G",
      name: "アイスブルーロング",
      palette: { hair: "#90E0EF", shirt: "#1D3557" },
      upper: `
        <rect x="8" y="2" width="8" height="1" fill="#222222"/>
        <rect x="6" y="3" width="2" height="1" fill="#222222"/>
        <rect x="8" y="3" width="8" height="1" fill="#90E0EF"/>
        <rect x="16" y="3" width="2" height="1" fill="#222222"/>
        <rect x="5" y="4" width="1" height="1" fill="#222222"/>
        <rect x="6" y="4" width="12" height="1" fill="#90E0EF"/>
        <rect x="18" y="4" width="1" height="1" fill="#222222"/>
        <rect x="4" y="5" width="1" height="1" fill="#222222"/>
        <rect x="5" y="5" width="14" height="1" fill="#90E0EF"/>
        <rect x="19" y="5" width="1" height="1" fill="#222222"/>
        <rect x="6" y="6" width="12" height="8" fill="#FFE0B2"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="6" y="6" width="4" height="1" fill="#90E0EF"/>
        <rect x="14" y="6" width="4" height="1" fill="#90E0EF"/>
        <rect x="6" y="7" width="2" height="1" fill="#90E0EF"/>
        <rect x="16" y="7" width="2" height="1" fill="#90E0EF"/>
        <rect x="8" y="8" width="2" height="1" fill="#0077B6"/>
        <rect x="7" y="9" width="1" height="1" fill="#222222"/>
        <rect x="8" y="9" width="2" height="1" fill="#0077B6"/>
        <rect x="14" y="8" width="2" height="1" fill="#0077B6"/>
        <rect x="14" y="9" width="2" height="1" fill="#0077B6"/>
        <rect x="16" y="9" width="1" height="1" fill="#222222"/>
        <rect x="11" y="12" width="2" height="1" fill="#222222"/>
      ` + makeTorso("#1D3557") + `
        <rect x="3" y="6" width="1" height="9" fill="#222222"/>
        <rect x="4" y="6" width="2" height="9" fill="#90E0EF"/>
        <rect x="6" y="8" width="1" height="7" fill="#222222"/>
        <rect x="4" y="15" width="2" height="1" fill="#222222"/>
        <rect x="20" y="6" width="1" height="9" fill="#222222"/>
        <rect x="18" y="6" width="2" height="9" fill="#90E0EF"/>
        <rect x="17" y="8" width="1" height="7" fill="#222222"/>
        <rect x="18" y="15" width="2" height="1" fill="#222222"/>
      `
    },
    H: {
      id: "H",
      name: "赤モヒカン",
      palette: { hair: "#D62828", shirt: "#333333" },
      upper: makeStandardHead("#FFE0B2") + `
        <rect x="10" y="0" width="4" height="1" fill="#222222"/>
        <rect x="10" y="1" width="1" height="5" fill="#222222"/>
        <rect x="11" y="1" width="2" height="6" fill="#D62828"/>
        <rect x="13" y="1" width="1" height="5" fill="#222222"/>
        <rect x="6" y="7" width="2" height="1" fill="#222222"/>
        <rect x="8" y="8" width="2" height="1" fill="#222222"/>
        <rect x="16" y="7" width="2" height="1" fill="#222222"/>
        <rect x="14" y="8" width="2" height="1" fill="#222222"/>
        <rect x="7" y="9" width="2" height="1" fill="#FFFFFF"/>
        <rect x="7" y="10" width="2" height="1" fill="#222222"/>
        <rect x="15" y="9" width="2" height="1" fill="#FFFFFF"/>
        <rect x="15" y="10" width="2" height="1" fill="#222222"/>
        <rect x="14" y="11" width="1" height="1" fill="#222222"/>
        <rect x="9" y="12" width="5" height="1" fill="#222222"/>
      ` + makeTorso("#333333")
    },
    I: {
      id: "I",
      name: "ピンクツインテ",
      palette: { hair: "#FF70A6", shirt: "#FF9770" },
      upper: makeStandardHead("#FF70A6") + `
        <rect x="2" y="5" width="2" height="1" fill="#222222"/>
        <rect x="1" y="6" width="1" height="6" fill="#222222"/>
        <rect x="2" y="6" width="2" height="6" fill="#FF70A6"/>
        <rect x="2" y="12" width="2" height="1" fill="#222222"/>
        <rect x="20" y="5" width="2" height="1" fill="#222222"/>
        <rect x="22" y="6" width="1" height="6" fill="#222222"/>
        <rect x="20" y="6" width="2" height="6" fill="#FF70A6"/>
        <rect x="20" y="12" width="2" height="1" fill="#222222"/>
        <rect x="5" y="6" width="14" height="1" fill="#FF70A6"/>
        <rect x="6" y="7" width="3" height="3" fill="#222222"/>
        <rect x="6" y="7" width="1" height="1" fill="#FFFFFF"/>
        <rect x="8" y="9" width="1" height="1" fill="#FFFFFF"/>
        <rect x="15" y="7" width="3" height="3" fill="#222222"/>
        <rect x="15" y="7" width="1" height="1" fill="#FFFFFF"/>
        <rect x="17" y="9" width="1" height="1" fill="#FFFFFF"/>
        <rect x="5" y="10" width="2" height="1" fill="#FF5D8F"/>
        <rect x="17" y="10" width="2" height="1" fill="#FF5D8F"/>
        <rect x="10" y="11" width="1" height="1" fill="#222222"/>
        <rect x="13" y="11" width="1" height="1" fill="#222222"/>
        <rect x="11" y="12" width="2" height="1" fill="#FF5D8F"/>
      ` + makeTorso("#FF9770")
    },
    J: {
      id: "J",
      name: "オールバックダンディ",
      palette: { hair: "#6C757D", shirt: "#7F4F24" },
      upper: `
        <rect x="8" y="2" width="8" height="1" fill="#222222"/>
        <rect x="6" y="3" width="2" height="1" fill="#222222"/>
        <rect x="8" y="3" width="8" height="1" fill="#6C757D"/>
        <rect x="16" y="3" width="2" height="1" fill="#222222"/>
        <rect x="5" y="4" width="1" height="1" fill="#222222"/>
        <rect x="6" y="4" width="12" height="1" fill="#6C757D"/>
        <rect x="18" y="4" width="1" height="1" fill="#222222"/>
        <rect x="4" y="5" width="1" height="8" fill="#222222"/>
        <rect x="19" y="5" width="1" height="8" fill="#222222"/>
        <rect x="5" y="5" width="14" height="8" fill="#FFE0B2"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="5" y="5" width="4" height="1" fill="#6C757D"/>
        <rect x="15" y="5" width="4" height="1" fill="#6C757D"/>
        <rect x="5" y="6" width="1" height="3" fill="#6C757D"/>
        <rect x="18" y="6" width="1" height="3" fill="#6C757D"/>
        <rect x="7" y="7" width="3" height="1" fill="#495057"/>
        <rect x="14" y="7" width="3" height="1" fill="#495057"/>
        <rect x="7" y="8" width="2" height="1" fill="#222222"/>
        <rect x="15" y="8" width="2" height="1" fill="#222222"/>
        <rect x="9" y="11" width="6" height="1" fill="#495057"/>
        <rect x="8" y="12" width="2" height="1" fill="#495057"/>
        <rect x="14" y="12" width="2" height="1" fill="#495057"/>
      ` + makeTorso("#7F4F24")
    },
    K: {
      id: "K",
      name: "深めフード",
      palette: { hair: "#2D6A4F", shirt: "#40916C" },
      upper: `
        <rect x="10" y="0" width="4" height="1" fill="#222222"/>
        <rect x="9" y="1" width="1" height="1" fill="#222222"/>
        <rect x="10" y="1" width="4" height="1" fill="#2D6A4F"/>
        <rect x="14" y="1" width="1" height="1" fill="#222222"/>
        <rect x="7" y="2" width="2" height="1" fill="#222222"/>
        <rect x="9" y="2" width="6" height="1" fill="#2D6A4F"/>
        <rect x="15" y="2" width="2" height="1" fill="#222222"/>
        <rect x="6" y="3" width="1" height="1" fill="#222222"/>
        <rect x="7" y="3" width="10" height="1" fill="#2D6A4F"/>
        <rect x="17" y="3" width="1" height="1" fill="#222222"/>
        <rect x="5" y="4" width="1" height="1" fill="#222222"/>
        <rect x="6" y="4" width="12" height="1" fill="#2D6A4F"/>
        <rect x="18" y="4" width="1" height="1" fill="#222222"/>
        <rect x="4" y="5" width="1" height="8" fill="#222222"/>
        <rect x="19" y="5" width="1" height="8" fill="#222222"/>
        <rect x="5" y="6" width="14" height="7" fill="#FFE0B2"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="5" y="5" width="14" height="3" fill="#2D6A4F"/>
        <rect x="5" y="8" width="8" height="1" fill="#2D6A4F"/>
        <rect x="18" y="8" width="1" height="1" fill="#2D6A4F"/>
        <rect x="5" y="9" width="6" height="1" fill="#2D6A4F"/>
        <rect x="15" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="16" y="8" width="1" height="1" fill="#FFB703"/>
        <rect x="15" y="9" width="2" height="1" fill="#FFB703"/>
        <rect x="12" y="12" width="2" height="1" fill="#222222"/>
      ` + makeTorso("#40916C")
    },
    L: {
      id: "L",
      name: "金髪マッシュ丸眼鏡",
      palette: { hair: "#FFD166", shirt: "#118AB2" },
      upper: makeStandardHead("#FFD166") + `
        <rect x="5" y="6" width="14" height="1" fill="#FFD166"/>
        <rect x="5" y="7" width="2" height="1" fill="#FFD166"/>
        <rect x="17" y="7" width="2" height="1" fill="#FFD166"/>
        <rect x="7" y="8" width="2" height="1" fill="#222222"/>
        <rect x="6" y="9" width="1" height="1" fill="#222222"/>
        <rect x="7" y="9" width="1" height="1" fill="#FFFFFF"/>
        <rect x="8" y="9" width="1" height="1" fill="#222222"/>
        <rect x="9" y="9" width="1" height="1" fill="#222222"/>
        <rect x="7" y="10" width="2" height="1" fill="#222222"/>
        <rect x="10" y="9" width="4" height="1" fill="#222222"/>
        <rect x="15" y="8" width="2" height="1" fill="#222222"/>
        <rect x="14" y="9" width="1" height="1" fill="#222222"/>
        <rect x="15" y="9" width="1" height="1" fill="#222222"/>
        <rect x="16" y="9" width="1" height="1" fill="#FFFFFF"/>
        <rect x="17" y="9" width="1" height="1" fill="#222222"/>
        <rect x="15" y="10" width="2" height="1" fill="#222222"/>
        <rect x="11" y="12" width="2" height="1" fill="#222222"/>
      ` + makeTorso("#118AB2")
    },
    M: {
      id: "M",
      name: "白髪ポニーテール",
      palette: { hair: "#E0E1DD", shirt: "#2B2D42" },
      upper: makeStandardHead("#E0E1DD") + `
        <rect x="18" y="2" width="3" height="1" fill="#222222"/>
        <rect x="18" y="3" width="3" height="1" fill="#E0E1DD"/>
        <rect x="21" y="3" width="1" height="1" fill="#222222"/>
        <rect x="19" y="4" width="2" height="1" fill="#E0E1DD"/>
        <rect x="21" y="4" width="1" height="1" fill="#222222"/>
        <rect x="19" y="5" width="3" height="1" fill="#222222"/>
        <rect x="5" y="6" width="3" height="1" fill="#E0E1DD"/>
        <rect x="10" y="6" width="4" height="1" fill="#E0E1DD"/>
        <rect x="16" y="6" width="3" height="1" fill="#E0E1DD"/>
        <rect x="7" y="7" width="3" height="1" fill="#495057"/>
        <rect x="14" y="7" width="3" height="1" fill="#495057"/>
        <rect x="7" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="8" y="8" width="1" height="1" fill="#E63946"/>
        <rect x="7" y="9" width="2" height="1" fill="#E63946"/>
        <rect x="15" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="16" y="8" width="1" height="1" fill="#E63946"/>
        <rect x="15" y="9" width="2" height="1" fill="#E63946"/>
        <rect x="10" y="12" width="4" height="1" fill="#222222"/>
      ` + makeTorso("#2B2D42")
    },
    N: {
      id: "N",
      name: "紫ウェーブ半目",
      palette: { hair: "#9D4EDD", shirt: "#5A189A" },
      upper: `
        <rect x="7" y="2" width="10" height="1" fill="#222222"/>
        <rect x="5" y="3" width="2" height="1" fill="#222222"/>
        <rect x="7" y="3" width="10" height="1" fill="#9D4EDD"/>
        <rect x="17" y="3" width="2" height="1" fill="#222222"/>
        <rect x="4" y="4" width="1" height="1" fill="#222222"/>
        <rect x="5" y="4" width="14" height="1" fill="#9D4EDD"/>
        <rect x="19" y="4" width="1" height="1" fill="#222222"/>
        <rect x="3" y="5" width="1" height="4" fill="#222222"/>
        <rect x="4" y="5" width="16" height="1" fill="#9D4EDD"/>
        <rect x="20" y="5" width="1" height="4" fill="#222222"/>
        <rect x="4" y="6" width="1" height="7" fill="#222222"/>
        <rect x="19" y="6" width="1" height="7" fill="#222222"/>
        <rect x="5" y="6" width="14" height="7" fill="#FFE0B2"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="4" y="6" width="3" height="2" fill="#9D4EDD"/>
        <rect x="9" y="6" width="6" height="1" fill="#9D4EDD"/>
        <rect x="17" y="6" width="3" height="2" fill="#9D4EDD"/>
        <rect x="3" y="9" width="1" height="1" fill="#222222"/>
        <rect x="20" y="9" width="1" height="1" fill="#222222"/>
        <rect x="7" y="8" width="3" height="1" fill="#D4A373"/>
        <rect x="7" y="9" width="3" height="1" fill="#222222"/>
        <rect x="14" y="8" width="3" height="1" fill="#D4A373"/>
        <rect x="14" y="9" width="3" height="1" fill="#222222"/>
        <rect x="11" y="11" width="2" height="1" fill="#222222"/>
        <rect x="11" y="12" width="2" height="1" fill="#FF9AA2"/>
      ` + makeTorso("#5A189A")
    },
    O: {
      id: "O",
      name: "緑リーゼント星目",
      palette: { hair: "#06D6A0", shirt: "#2B2D42" },
      upper: `
        <rect x="9" y="0" width="7" height="1" fill="#222222"/>
        <rect x="8" y="1" width="1" height="1" fill="#222222"/>
        <rect x="9" y="1" width="8" height="1" fill="#06D6A0"/>
        <rect x="17" y="1" width="1" height="1" fill="#222222"/>
        <rect x="7" y="2" width="1" height="1" fill="#222222"/>
        <rect x="8" y="2" width="10" height="1" fill="#06D6A0"/>
        <rect x="18" y="2" width="1" height="1" fill="#222222"/>
        <rect x="6" y="3" width="1" height="1" fill="#222222"/>
        <rect x="7" y="3" width="10" height="1" fill="#06D6A0"/>
        <rect x="17" y="3" width="1" height="1" fill="#222222"/>
        <rect x="5" y="4" width="1" height="1" fill="#222222"/>
        <rect x="6" y="4" width="12" height="1" fill="#06D6A0"/>
        <rect x="18" y="4" width="1" height="1" fill="#222222"/>
        <rect x="4" y="5" width="1" height="1" fill="#222222"/>
        <rect x="5" y="5" width="14" height="1" fill="#06D6A0"/>
        <rect x="19" y="5" width="1" height="1" fill="#222222"/>
        <rect x="4" y="6" width="1" height="7" fill="#222222"/>
        <rect x="19" y="6" width="1" height="7" fill="#222222"/>
        <rect x="5" y="6" width="14" height="7" fill="#FFE0B2"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="5" y="6" width="1" height="3" fill="#06D6A0"/>
        <rect x="18" y="6" width="1" height="3" fill="#06D6A0"/>
        <rect x="6" y="7" width="3" height="3" fill="#222222"/>
        <rect x="7" y="7" width="1" height="3" fill="#FFD166"/>
        <rect x="6" y="8" width="3" height="1" fill="#FFD166"/>
        <rect x="7" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="15" y="7" width="3" height="3" fill="#222222"/>
        <rect x="16" y="7" width="1" height="3" fill="#FFD166"/>
        <rect x="15" y="8" width="3" height="1" fill="#FFD166"/>
        <rect x="16" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="9" y="11" width="6" height="1" fill="#222222"/>
        <rect x="10" y="12" width="4" height="1" fill="#FFFFFF"/>
        <rect x="6" y="15" width="1" height="1" fill="#222222"/>
        <rect x="7" y="15" width="4" height="1" fill="#2B2D42"/>
        <rect x="11" y="15" width="2" height="2" fill="#FFFFFF"/>
        <rect x="13" y="15" width="4" height="1" fill="#2B2D42"/>
        <rect x="17" y="15" width="1" height="1" fill="#222222"/>
        <rect x="5" y="16" width="2" height="1" fill="#222222"/>
        <rect x="7" y="16" width="4" height="1" fill="#2B2D42"/>
        <rect x="13" y="16" width="4" height="1" fill="#2B2D42"/>
        <rect x="17" y="16" width="2" height="1" fill="#222222"/>
        <rect x="5" y="17" width="1" height="2" fill="#222222"/>
        <rect x="6" y="17" width="1" height="1" fill="#2B2D42"/>
        <rect x="6" y="18" width="1" height="1" fill="#FFE0B2"/>
        <rect x="7" y="17" width="1" height="2" fill="#222222"/>
        <rect x="8" y="17" width="8" height="2" fill="#2B2D42"/>
        <rect x="16" y="17" width="1" height="2" fill="#222222"/>
        <rect x="17" y="17" width="1" height="1" fill="#2B2D42"/>
        <rect x="17" y="18" width="1" height="1" fill="#FFE0B2"/>
        <rect x="18" y="17" width="1" height="2" fill="#222222"/>
        <rect x="6" y="19" width="12" height="1" fill="#222222"/>
      `
    },
    P: {
      id: "P",
      name: "アホ毛涙目",
      palette: { hair: "#4CC9F0", shirt: "#4361EE" },
      upper: makeStandardHead("#4CC9F0") + `
        <rect x="11" y="0" width="2" height="1" fill="#222222"/>
        <rect x="10" y="1" width="1" height="1" fill="#222222"/>
        <rect x="11" y="1" width="1" height="1" fill="#4CC9F0"/>
        <rect x="12" y="1" width="1" height="1" fill="#222222"/>
        <rect x="5" y="6" width="2" height="1" fill="#4CC9F0"/>
        <rect x="10" y="6" width="4" height="1" fill="#4CC9F0"/>
        <rect x="17" y="6" width="2" height="1" fill="#4CC9F0"/>
        <rect x="8" y="6" width="1" height="1" fill="#222222"/>
        <rect x="6" y="7" width="2" height="1" fill="#222222"/>
        <rect x="15" y="6" width="1" height="1" fill="#222222"/>
        <rect x="16" y="7" width="2" height="1" fill="#222222"/>
        <rect x="7" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="8" y="8" width="1" height="1" fill="#222222"/>
        <rect x="7" y="9" width="2" height="1" fill="#222222"/>
        <rect x="6" y="10" width="1" height="2" fill="#4CC9F0"/>
        <rect x="15" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="16" y="8" width="1" height="1" fill="#222222"/>
        <rect x="15" y="9" width="2" height="1" fill="#222222"/>
        <rect x="17" y="10" width="1" height="2" fill="#4CC9F0"/>
        <rect x="10" y="12" width="1" height="1" fill="#222222"/>
        <rect x="11" y="11" width="2" height="1" fill="#222222"/>
        <rect x="13" y="12" width="1" height="1" fill="#222222"/>
      ` + makeTorso("#4361EE")
    },
    Q: {
      id: "Q",
      name: "三つ編みそばかす",
      palette: { hair: "#BC4749", shirt: "#6A994E" },
      upper: makeStandardHead("#BC4749") + `
        <rect x="5" y="6" width="5" height="1" fill="#BC4749"/>
        <rect x="14" y="6" width="5" height="1" fill="#BC4749"/>
        <rect x="7" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="8" y="8" width="1" height="1" fill="#222222"/>
        <rect x="7" y="9" width="2" height="1" fill="#222222"/>
        <rect x="15" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="16" y="8" width="1" height="1" fill="#222222"/>
        <rect x="15" y="9" width="2" height="1" fill="#222222"/>
        <rect x="6" y="10" width="1" height="1" fill="#D4A373"/>
        <rect x="8" y="10" width="1" height="1" fill="#D4A373"/>
        <rect x="15" y="10" width="1" height="1" fill="#D4A373"/>
        <rect x="17" y="10" width="1" height="1" fill="#D4A373"/>
        <rect x="10" y="11" width="1" height="1" fill="#222222"/>
        <rect x="13" y="11" width="1" height="1" fill="#222222"/>
        <rect x="11" y="12" width="2" height="1" fill="#222222"/>
      ` + makeTorso("#6A994E") + `
        <rect x="2" y="7" width="2" height="1" fill="#222222"/>
        <rect x="1" y="8" width="1" height="8" fill="#222222"/>
        <rect x="2" y="8" width="2" height="8" fill="#BC4749"/>
        <rect x="2" y="10" width="2" height="1" fill="#8C2F39"/>
        <rect x="2" y="13" width="2" height="1" fill="#8C2F39"/>
        <rect x="2" y="16" width="2" height="1" fill="#222222"/>
        <rect x="20" y="7" width="2" height="1" fill="#222222"/>
        <rect x="22" y="8" width="1" height="8" fill="#222222"/>
        <rect x="20" y="8" width="2" height="8" fill="#BC4749"/>
        <rect x="20" y="10" width="2" height="1" fill="#8C2F39"/>
        <rect x="20" y="13" width="2" height="1" fill="#8C2F39"/>
        <rect x="20" y="16" width="2" height="1" fill="#222222"/>
      `
    },
    R: {
      id: "R",
      name: "メカクレギザ歯",
      palette: { hair: "#1B1B1E", shirt: "#7209B7" },
      upper: makeStandardHead("#1B1B1E") + `
        <rect x="5" y="6" width="14" height="3" fill="#1B1B1E"/>
        <rect x="5" y="9" width="8" height="1" fill="#1B1B1E"/>
        <rect x="17" y="9" width="2" height="1" fill="#1B1B1E"/>
        <rect x="5" y="10" width="5" height="1" fill="#1B1B1E"/>
        <rect x="15" y="9" width="1" height="1" fill="#FFFFFF"/>
        <rect x="16" y="9" width="1" height="1" fill="#9D4EDD"/>
        <rect x="9" y="11" width="6" height="1" fill="#222222"/>
        <rect x="10" y="12" width="1" height="1" fill="#FFFFFF"/>
        <rect x="11" y="12" width="1" height="1" fill="#222222"/>
        <rect x="12" y="12" width="1" height="1" fill="#FFFFFF"/>
        <rect x="13" y="12" width="1" height="1" fill="#222222"/>
      ` + makeTorso("#7209B7")
    },
    S: {
      id: "S",
      name: "七三分けモノクル",
      palette: { hair: "#8D6E63", shirt: "#264653" },
      upper: `
        <rect x="8" y="2" width="8" height="1" fill="#222222"/>
        <rect x="6" y="3" width="2" height="1" fill="#222222"/>
        <rect x="8" y="3" width="8" height="1" fill="#8D6E63"/>
        <rect x="16" y="3" width="2" height="1" fill="#222222"/>
        <rect x="5" y="4" width="1" height="1" fill="#222222"/>
        <rect x="6" y="4" width="8" height="1" fill="#8D6E63"/>
        <rect x="14" y="4" width="1" height="1" fill="#FFE0B2"/>
        <rect x="15" y="4" width="3" height="1" fill="#8D6E63"/>
        <rect x="18" y="4" width="1" height="1" fill="#222222"/>
        <rect x="4" y="5" width="1" height="8" fill="#222222"/>
        <rect x="19" y="5" width="1" height="8" fill="#222222"/>
        <rect x="5" y="5" width="14" height="8" fill="#FFE0B2"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="5" y="5" width="8" height="1" fill="#8D6E63"/>
        <rect x="15" y="5" width="4" height="1" fill="#8D6E63"/>
        <rect x="5" y="6" width="3" height="1" fill="#8D6E63"/>
        <rect x="7" y="8" width="2" height="1" fill="#222222"/>
        <rect x="14" y="7" width="4" height="1" fill="#FFB703"/>
        <rect x="14" y="8" width="1" height="2" fill="#FFB703"/>
        <rect x="15" y="8" width="2" height="2" fill="#FFFFFF"/>
        <rect x="15" y="9" width="1" height="1" fill="#222222"/>
        <rect x="17" y="8" width="1" height="2" fill="#FFB703"/>
        <rect x="14" y="10" width="4" height="1" fill="#FFB703"/>
        <rect x="18" y="10" width="1" height="3" fill="#FFB703"/>
        <rect x="11" y="11" width="2" height="1" fill="#5C4033"/>
        <rect x="10" y="12" width="4" height="1" fill="#5C4033"/>
      ` + makeTorso("#264653")
    },
    T: {
      id: "T",
      name: "ネオンイエローサングラス",
      palette: { hair: "#CCFF33", shirt: "#F72585" },
      upper: `
        <rect x="6" y="1" width="1" height="1" fill="#222222"/>
        <rect x="9" y="1" width="2" height="1" fill="#222222"/>
        <rect x="13" y="1" width="2" height="1" fill="#222222"/>
        <rect x="17" y="1" width="1" height="1" fill="#222222"/>
        <rect x="5" y="2" width="1" height="1" fill="#222222"/>
        <rect x="6" y="2" width="2" height="1" fill="#CCFF33"/>
        <rect x="8" y="2" width="1" height="1" fill="#222222"/>
        <rect x="9" y="2" width="2" height="1" fill="#CCFF33"/>
        <rect x="11" y="2" width="2" height="1" fill="#222222"/>
        <rect x="13" y="2" width="2" height="1" fill="#CCFF33"/>
        <rect x="15" y="2" width="1" height="1" fill="#222222"/>
        <rect x="16" y="2" width="2" height="1" fill="#CCFF33"/>
        <rect x="18" y="2" width="1" height="1" fill="#222222"/>
        <rect x="4" y="3" width="1" height="3" fill="#222222"/>
        <rect x="5" y="3" width="14" height="3" fill="#CCFF33"/>
        <rect x="19" y="3" width="1" height="3" fill="#222222"/>
        <rect x="4" y="6" width="1" height="7" fill="#222222"/>
        <rect x="19" y="6" width="1" height="7" fill="#222222"/>
        <rect x="5" y="6" width="14" height="7" fill="#FFE0B2"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="5" y="8" width="14" height="1" fill="#222222"/>
        <rect x="6" y="9" width="5" height="1" fill="#222222"/>
        <rect x="13" y="9" width="5" height="1" fill="#222222"/>
        <rect x="7" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="14" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="14" y="11" width="1" height="1" fill="#222222"/>
        <rect x="10" y="12" width="4" height="1" fill="#222222"/>
      ` + makeTorso("#F72585")
    },
    U: {
      id: "U",
      name: "斜め前髪垂れ目",
      palette: { hair: "#7F5539", shirt: "#F28482" },
      upper: makeStandardHead("#7F5539") + `
        <rect x="5" y="6" width="11" height="1" fill="#7F5539"/>
        <rect x="5" y="7" width="5" height="1" fill="#7F5539"/>
        <rect x="5" y="8" width="2" height="2" fill="#7F5539"/>
        <rect x="8" y="8" width="2" height="1" fill="#222222"/>
        <rect x="7" y="9" width="2" height="1" fill="#222222"/>
        <rect x="14" y="8" width="2" height="1" fill="#222222"/>
        <rect x="15" y="9" width="2" height="1" fill="#222222"/>
        <rect x="6" y="10" width="2" height="1" fill="#FF9AA2"/>
        <rect x="16" y="10" width="2" height="1" fill="#FF9AA2"/>
        <rect x="10" y="11" width="1" height="1" fill="#222222"/>
        <rect x="13" y="11" width="1" height="1" fill="#222222"/>
        <rect x="11" y="12" width="2" height="1" fill="#222222"/>
      ` + makeTorso("#F28482")
    },
    V: {
      id: "V",
      name: "銀髪ツノ竜人",
      palette: { hair: "#CED4DA", shirt: "#9B2226" },
      upper: `
        <rect x="6" y="1" width="1" height="1" fill="#222222"/>
        <rect x="17" y="1" width="1" height="1" fill="#222222"/>
        <rect x="5" y="2" width="1" height="1" fill="#222222"/>
        <rect x="6" y="2" width="1" height="1" fill="#495057"/>
        <rect x="7" y="2" width="10" height="1" fill="#222222"/>
        <rect x="17" y="2" width="1" height="1" fill="#495057"/>
        <rect x="18" y="2" width="1" height="1" fill="#222222"/>
        <rect x="5" y="3" width="1" height="1" fill="#222222"/>
        <rect x="6" y="3" width="2" height="1" fill="#495057"/>
        <rect x="8" y="3" width="8" height="1" fill="#CED4DA"/>
        <rect x="16" y="3" width="2" height="1" fill="#495057"/>
        <rect x="18" y="3" width="1" height="1" fill="#222222"/>
        <rect x="5" y="4" width="1" height="1" fill="#222222"/>
        <rect x="6" y="4" width="12" height="1" fill="#CED4DA"/>
        <rect x="18" y="4" width="1" height="1" fill="#222222"/>
        <rect x="4" y="5" width="1" height="1" fill="#222222"/>
        <rect x="5" y="5" width="14" height="1" fill="#CED4DA"/>
        <rect x="19" y="5" width="1" height="1" fill="#222222"/>
        <rect x="4" y="6" width="1" height="7" fill="#222222"/>
        <rect x="19" y="6" width="1" height="7" fill="#222222"/>
        <rect x="5" y="6" width="14" height="7" fill="#FFE0B2"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="5" y="6" width="2" height="1" fill="#CED4DA"/>
        <rect x="11" y="6" width="2" height="2" fill="#CED4DA"/>
        <rect x="17" y="6" width="2" height="1" fill="#CED4DA"/>
        <rect x="7" y="8" width="2" height="2" fill="#FFB703"/>
        <rect x="8" y="8" width="1" height="2" fill="#222222"/>
        <rect x="15" y="8" width="2" height="2" fill="#FFB703"/>
        <rect x="15" y="8" width="1" height="2" fill="#222222"/>
        <rect x="10" y="12" width="4" height="1" fill="#222222"/>
      ` + makeTorso("#9B2226")
    },
    W: {
      id: "W",
      name: "くるくるパーマ発明家",
      palette: { hair: "#E76F51", shirt: "#F8F9FA" },
      upper: `
        <rect x="6" y="1" width="4" height="1" fill="#222222"/>
        <rect x="14" y="1" width="4" height="1" fill="#222222"/>
        <rect x="5" y="2" width="1" height="1" fill="#222222"/>
        <rect x="6" y="2" width="4" height="1" fill="#E76F51"/>
        <rect x="10" y="2" width="4" height="1" fill="#222222"/>
        <rect x="14" y="2" width="4" height="1" fill="#E76F51"/>
        <rect x="18" y="2" width="1" height="1" fill="#222222"/>
        <rect x="4" y="3" width="1" height="1" fill="#222222"/>
        <rect x="5" y="3" width="14" height="1" fill="#E76F51"/>
        <rect x="19" y="3" width="1" height="1" fill="#222222"/>
        <rect x="3" y="4" width="1" height="3" fill="#222222"/>
        <rect x="4" y="4" width="16" height="2" fill="#E76F51"/>
        <rect x="20" y="4" width="1" height="3" fill="#222222"/>
        <rect x="7" y="4" width="2" height="1" fill="#F4A261"/>
        <rect x="15" y="4" width="2" height="1" fill="#F4A261"/>
        <rect x="4" y="6" width="1" height="7" fill="#222222"/>
        <rect x="19" y="6" width="1" height="7" fill="#222222"/>
        <rect x="5" y="6" width="14" height="7" fill="#FFE0B2"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="5" y="6" width="4" height="1" fill="#E76F51"/>
        <rect x="10" y="6" width="4" height="1" fill="#E76F51"/>
        <rect x="15" y="6" width="4" height="1" fill="#E76F51"/>
        <rect x="7" y="8" width="2" height="2" fill="#222222"/>
        <rect x="7" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="15" y="8" width="2" height="2" fill="#222222"/>
        <rect x="15" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="10" y="11" width="1" height="1" fill="#222222"/>
        <rect x="13" y="11" width="1" height="1" fill="#222222"/>
        <rect x="11" y="12" width="2" height="1" fill="#222222"/>
      ` + makeTorso("#F8F9FA")
    },
    X: {
      id: "X",
      name: "忍者覆面",
      palette: { hair: "#1D3557", shirt: "#1D3557" },
      upper: `
        <rect x="8" y="2" width="8" height="1" fill="#222222"/>
        <rect x="6" y="3" width="2" height="1" fill="#222222"/>
        <rect x="8" y="3" width="8" height="1" fill="#1D3557"/>
        <rect x="16" y="3" width="2" height="1" fill="#222222"/>
        <rect x="5" y="4" width="1" height="1" fill="#222222"/>
        <rect x="6" y="4" width="12" height="1" fill="#1D3557"/>
        <rect x="18" y="4" width="1" height="1" fill="#222222"/>
        <rect x="4" y="5" width="1" height="8" fill="#222222"/>
        <rect x="19" y="5" width="1" height="8" fill="#222222"/>
        <rect x="5" y="5" width="14" height="2" fill="#1D3557"/>
        <rect x="5" y="7" width="3" height="1" fill="#1D3557"/>
        <rect x="8" y="7" width="8" height="1" fill="#ADB5BD"/>
        <rect x="16" y="7" width="3" height="1" fill="#1D3557"/>
        <rect x="5" y="8" width="14" height="3" fill="#FFE0B2"/>
        <rect x="7" y="8" width="3" height="1" fill="#222222"/>
        <rect x="7" y="9" width="1" height="1" fill="#FFFFFF"/>
        <rect x="8" y="9" width="2" height="1" fill="#222222"/>
        <rect x="14" y="8" width="3" height="1" fill="#222222"/>
        <rect x="14" y="9" width="2" height="1" fill="#222222"/>
        <rect x="16" y="9" width="1" height="1" fill="#FFFFFF"/>
        <rect x="5" y="11" width="14" height="2" fill="#1D3557"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#1D3557"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
      ` + makeTorso("#1D3557")
    },
    Y: {
      id: "Y",
      name: "ミント姫カット",
      palette: { hair: "#80FFDB", shirt: "#B5179E" },
      upper: `
        <rect x="7" y="2" width="10" height="1" fill="#222222"/>
        <rect x="5" y="3" width="2" height="1" fill="#222222"/>
        <rect x="7" y="3" width="10" height="1" fill="#80FFDB"/>
        <rect x="17" y="3" width="2" height="1" fill="#222222"/>
        <rect x="4" y="4" width="1" height="1" fill="#222222"/>
        <rect x="5" y="4" width="14" height="1" fill="#80FFDB"/>
        <rect x="19" y="4" width="1" height="1" fill="#222222"/>
        <rect x="3" y="5" width="1" height="1" fill="#222222"/>
        <rect x="4" y="5" width="16" height="1" fill="#80FFDB"/>
        <rect x="20" y="5" width="1" height="1" fill="#222222"/>
        <rect x="6" y="6" width="12" height="8" fill="#FFE0B2"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="6" y="6" width="12" height="1" fill="#80FFDB"/>
        <rect x="7" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="8" y="8" width="1" height="1" fill="#222222"/>
        <rect x="7" y="9" width="2" height="1" fill="#222222"/>
        <rect x="15" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="16" y="8" width="1" height="1" fill="#222222"/>
        <rect x="15" y="9" width="2" height="1" fill="#222222"/>
        <rect x="6" y="10" width="2" height="1" fill="#FF9AA2"/>
        <rect x="16" y="10" width="2" height="1" fill="#FF9AA2"/>
        <rect x="11" y="12" width="2" height="1" fill="#E63946"/>
      ` + makeTorso("#B5179E") + `
        <rect x="3" y="6" width="1" height="9" fill="#222222"/>
        <rect x="4" y="6" width="2" height="9" fill="#80FFDB"/>
        <rect x="6" y="7" width="1" height="5" fill="#80FFDB"/>
        <rect x="6" y="12" width="1" height="3" fill="#222222"/>
        <rect x="4" y="15" width="2" height="1" fill="#222222"/>
        <rect x="20" y="6" width="1" height="9" fill="#222222"/>
        <rect x="18" y="6" width="2" height="9" fill="#80FFDB"/>
        <rect x="17" y="7" width="1" height="5" fill="#80FFDB"/>
        <rect x="17" y="12" width="1" height="3" fill="#222222"/>
        <rect x="18" y="15" width="2" height="1" fill="#222222"/>
      `
    },
    Z: {
      id: "Z",
      name: "黄金王冠の王様",
      palette: { hair: "#FFF3B0", shirt: "#9E2A2B" },
      upper: `
        <rect x="8" y="0" width="1" height="1" fill="#222222"/>
        <rect x="11" y="0" width="2" height="1" fill="#222222"/>
        <rect x="15" y="0" width="1" height="1" fill="#222222"/>
        <rect x="7" y="1" width="1" height="2" fill="#222222"/>
        <rect x="8" y="1" width="1" height="1" fill="#FFD166"/>
        <rect x="9" y="1" width="2" height="1" fill="#222222"/>
        <rect x="11" y="1" width="2" height="1" fill="#FFD166"/>
        <rect x="13" y="1" width="2" height="1" fill="#222222"/>
        <rect x="15" y="1" width="1" height="1" fill="#FFD166"/>
        <rect x="16" y="1" width="1" height="2" fill="#222222"/>
        <rect x="8" y="2" width="3" height="1" fill="#FFB703"/>
        <rect x="11" y="2" width="2" height="1" fill="#E63946"/>
        <rect x="13" y="2" width="3" height="1" fill="#FFB703"/>
        <rect x="6" y="3" width="1" height="1" fill="#222222"/>
        <rect x="7" y="3" width="10" height="1" fill="#FFF3B0"/>
        <rect x="17" y="3" width="1" height="1" fill="#222222"/>
        <rect x="5" y="4" width="1" height="1" fill="#222222"/>
        <rect x="6" y="4" width="12" height="1" fill="#FFF3B0"/>
        <rect x="18" y="4" width="1" height="1" fill="#222222"/>
        <rect x="4" y="5" width="1" height="1" fill="#222222"/>
        <rect x="5" y="5" width="14" height="1" fill="#FFF3B0"/>
        <rect x="19" y="5" width="1" height="1" fill="#222222"/>
        <rect x="4" y="6" width="1" height="7" fill="#222222"/>
        <rect x="19" y="6" width="1" height="7" fill="#222222"/>
        <rect x="5" y="6" width="14" height="7" fill="#FFE0B2"/>
        <rect x="5" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="13" width="12" height="1" fill="#FFE0B2"/>
        <rect x="18" y="13" width="1" height="1" fill="#222222"/>
        <rect x="6" y="14" width="12" height="1" fill="#222222"/>
        <rect x="5" y="6" width="3" height="1" fill="#FFF3B0"/>
        <rect x="10" y="6" width="4" height="1" fill="#FFF3B0"/>
        <rect x="16" y="6" width="3" height="1" fill="#FFF3B0"/>
        <rect x="6" y="7" width="4" height="1" fill="#D4A373"/>
        <rect x="14" y="7" width="4" height="1" fill="#D4A373"/>
        <rect x="7" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="8" y="8" width="1" height="1" fill="#222222"/>
        <rect x="7" y="9" width="2" height="1" fill="#222222"/>
        <rect x="15" y="8" width="1" height="1" fill="#FFFFFF"/>
        <rect x="16" y="8" width="1" height="1" fill="#222222"/>
        <rect x="15" y="9" width="2" height="1" fill="#222222"/>
        <rect x="9" y="11" width="1" height="1" fill="#222222"/>
        <rect x="14" y="11" width="1" height="1" fill="#222222"/>
        <rect x="10" y="12" width="4" height="1" fill="#222222"/>
        <rect x="6" y="15" width="1" height="1" fill="#222222"/>
        <rect x="7" y="15" width="10" height="1" fill="#9E2A2B"/>
        <rect x="17" y="15" width="1" height="1" fill="#222222"/>
        <rect x="5" y="16" width="2" height="1" fill="#222222"/>
        <rect x="7" y="16" width="4" height="1" fill="#9E2A2B"/>
        <rect x="11" y="16" width="2" height="1" fill="#FFD166"/>
        <rect x="13" y="16" width="4" height="1" fill="#9E2A2B"/>
        <rect x="17" y="16" width="2" height="1" fill="#222222"/>
        <rect x="5" y="17" width="1" height="2" fill="#222222"/>
        <rect x="6" y="17" width="1" height="1" fill="#9E2A2B"/>
        <rect x="6" y="18" width="1" height="1" fill="#FFE0B2"/>
        <rect x="7" y="17" width="1" height="2" fill="#222222"/>
        <rect x="8" y="17" width="8" height="2" fill="#9E2A2B"/>
        <rect x="16" y="17" width="1" height="2" fill="#222222"/>
        <rect x="17" y="17" width="1" height="1" fill="#9E2A2B"/>
        <rect x="17" y="18" width="1" height="1" fill="#FFE0B2"/>
        <rect x="18" y="17" width="1" height="2" fill="#222222"/>
        <rect x="6" y="19" width="12" height="1" fill="#222222"/>
      `
    }
  };

  const CHARA_LIST = Object.values(CHARA_SET);

  function buildCharaSvg(id, options = {}) {
    const chara = CHARA_SET[id] || CHARA_SET.A;
    const {
      mode = "walk",
      width = 240,
      height = 300,
      embedStyle = true
    } = options;

    const cls = mode === "idle" ? "chara" : `chara ${mode}`;
    const styleTag = embedStyle ? `<style>${CHARA_ANIMATION_CSS}</style>` : "";

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -6 24 30" width="${width}" height="${height}" shape-rendering="crispEdges" class="${cls}" data-chara-id="${chara.id}">${styleTag}${COMMON_PARTS.shadow}<g class="upper-body">${chara.upper}</g><g class="leg-l">${COMMON_PARTS.legL}</g><g class="leg-r">${COMMON_PARTS.legR}</g></svg>`;
  }

  window.CHARA_SET = CHARA_SET;
  window.CHARA_LIST = CHARA_LIST;
  window.CHARA_ANIMATION_CSS = CHARA_ANIMATION_CSS;
  window.buildCharaSvg = buildCharaSvg;

  // カーネルプラグイン登録
  // 使い方: kernel.emit('character:draw', { spec, target })
  // spec = { charaId: 'A'~'Z', mode?: 'walk'|'jump'|'idle', seed?: 数値 }
  kernel.register('character', {
    init(k) {
      k.on('character:draw', ({ spec, target }) => {
        if (!target || !spec) return;
        const fallbackIdx = Math.abs(spec.seed || 0) % CHARA_LIST.length;
        const charaId = spec.charaId && CHARA_SET[spec.charaId]
          ? spec.charaId
          : CHARA_LIST[fallbackIdx].id;

        target.innerHTML = buildCharaSvg(charaId, {
          mode: spec.mode || 'walk',
          width: 240,
          height: 300,
          embedStyle: true
        });
      });
    }
  });
})();
