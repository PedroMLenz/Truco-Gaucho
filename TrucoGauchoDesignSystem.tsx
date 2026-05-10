import React, { useState } from 'react';

/**
 * TRUCO GAÚCHO - DESIGN SYSTEM
 * 
 * Identidade Visual Inspirada na Cultura Gaúcha
 * - Madeira rústica (pinus, cedro, ipê)
 * - Couro curtido e mate
 * - Cores da bandeira do RS (verde, vermelho, amarelo)
 * - Texturas naturais e artesanais
 * - Tipografia com personalidade gaúcha
 */

const TrucoGauchoDesignSystem = () => {
  const [activeTab, setActiveTab] = useState('colors');

  return (
    <div className="design-system">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Pirata+One&family=Merriweather:wght@400;700;900&family=Rye&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        :root {
          /* === CORES PRIMÁRIAS === */
          /* Madeiras */
          --wood-dark: #3E2723;        /* Ipê escuro */
          --wood-medium: #5D4037;      /* Cedro */
          --wood-light: #8D6E63;       /* Pinus claro */
          --wood-highlight: #A1887F;   /* Madeira envelhecida */
          
          /* Gaúcho tradicional */
          --gaucho-red: #C62828;       /* Vermelho bandeira RS */
          --gaucho-green: #2E7D32;     /* Verde mate */
          --gaucho-yellow: #F9A825;    /* Amarelo ouro */
          --gaucho-leather: #6D4C41;   /* Couro curtido */
          
          /* Mesa de jogo */
          --felt-green: #1B5E20;       /* Feltro da mesa */
          --felt-dark: #194D19;        /* Sombra do feltro */
          --card-white: #FAFAF8;       /* Branco das cartas */
          --card-cream: #F5F5DC;       /* Creme envelhecido */
          
          /* Acentos */
          --metal-gold: #FFB300;       /* Detalhes dourados */
          --metal-bronze: #8D6449;     /* Bronze envelhecido */
          --rope: #D4A574;             /* Corda de laço */
          
          /* === TEXTURAS === */
          --wood-grain: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.15'/%3E%3C/svg%3E");
          
          --leather-texture: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='noise2'%3E%3CfeTurbulence type='turbulence' baseFrequency='0.7' numOctaves='3' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise2)' opacity='0.2'/%3E%3C/svg%3E");
          
          /* === TIPOGRAFIA === */
          --font-display: 'Rye', serif;           /* Títulos principais */
          --font-heading: 'Pirata One', cursive;  /* Subtítulos */
          --font-body: 'Merriweather', serif;     /* Corpo de texto */
          
          /* === SOMBRAS E EFEITOS === */
          --shadow-soft: 0 2px 8px rgba(0, 0, 0, 0.15);
          --shadow-medium: 0 4px 16px rgba(0, 0, 0, 0.25);
          --shadow-hard: 0 8px 24px rgba(0, 0, 0, 0.4);
          --shadow-inset: inset 0 2px 4px rgba(0, 0, 0, 0.2);
          
          --glow-gold: 0 0 20px rgba(255, 179, 0, 0.4);
          --glow-red: 0 0 20px rgba(198, 40, 40, 0.4);
          
          /* === BORDAS === */
          --border-wood: 3px solid var(--wood-dark);
          --border-carved: 2px ridge var(--wood-light);
          --border-rope: 4px double var(--rope);
        }

        body {
          font-family: var(--font-body);
          background: linear-gradient(135deg, var(--wood-dark) 0%, var(--wood-medium) 100%);
          background-attachment: fixed;
          color: var(--card-white);
          min-height: 100vh;
        }

        /* === BACKGROUND TEXTURA DE MADEIRA === */
        body::before {
          content: '';
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: var(--wood-grain);
          opacity: 0.6;
          pointer-events: none;
          z-index: 0;
        }

        .design-system {
          position: relative;
          z-index: 1;
          max-width: 1400px;
          margin: 0 auto;
          padding: 60px 40px;
        }

        /* === HEADER === */
        .header {
          text-align: center;
          margin-bottom: 80px;
          position: relative;
        }

        .logo {
          font-family: var(--font-display);
          font-size: clamp(3rem, 8vw, 6rem);
          color: var(--metal-gold);
          text-shadow: 
            3px 3px 0 var(--wood-dark),
            5px 5px 0 rgba(0, 0, 0, 0.3),
            0 0 40px rgba(255, 179, 0, 0.3);
          letter-spacing: 4px;
          margin-bottom: 16px;
          animation: glow 3s ease-in-out infinite;
        }

        @keyframes glow {
          0%, 100% { text-shadow: 
            3px 3px 0 var(--wood-dark),
            5px 5px 0 rgba(0, 0, 0, 0.3),
            0 0 40px rgba(255, 179, 0, 0.3); }
          50% { text-shadow: 
            3px 3px 0 var(--wood-dark),
            5px 5px 0 rgba(0, 0, 0, 0.3),
            0 0 60px rgba(255, 179, 0, 0.6); }
        }

        .tagline {
          font-family: var(--font-heading);
          font-size: clamp(1.2rem, 3vw, 2rem);
          color: var(--rope);
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
          letter-spacing: 2px;
        }

        /* Decoração de corda */
        .header::before,
        .header::after {
          content: '';
          position: absolute;
          width: 200px;
          height: 4px;
          background: 
            repeating-linear-gradient(
              90deg,
              var(--rope) 0px,
              var(--rope) 10px,
              var(--wood-light) 10px,
              var(--wood-light) 12px
            );
          top: -30px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
        }

        .header::before {
          left: 50%;
          transform: translateX(-220px) rotate(-5deg);
        }

        .header::after {
          right: 50%;
          transform: translateX(220px) rotate(5deg);
        }

        /* === TABS NAVEGAÇÃO === */
        .tabs {
          display: flex;
          gap: 12px;
          margin-bottom: 40px;
          background: linear-gradient(180deg, var(--wood-medium), var(--wood-dark));
          padding: 20px;
          border-radius: 12px;
          border: var(--border-carved);
          box-shadow: var(--shadow-hard);
          flex-wrap: wrap;
          justify-content: center;
        }

        .tab {
          font-family: var(--font-heading);
          font-size: 1.1rem;
          padding: 14px 28px;
          background: linear-gradient(180deg, var(--wood-light), var(--wood-medium));
          color: var(--card-cream);
          border: 2px solid var(--wood-dark);
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: var(--shadow-medium);
          position: relative;
          overflow: hidden;
          letter-spacing: 1px;
        }

        .tab::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
          transition: left 0.5s;
        }

        .tab:hover::before {
          left: 100%;
        }

        .tab:hover {
          transform: translateY(-3px);
          box-shadow: var(--shadow-hard), var(--glow-gold);
          border-color: var(--metal-gold);
        }

        .tab.active {
          background: linear-gradient(180deg, var(--metal-gold), var(--gaucho-yellow));
          color: var(--wood-dark);
          border-color: var(--metal-gold);
          box-shadow: var(--shadow-hard), var(--glow-gold);
          font-weight: 700;
        }

        /* === CONTENT PANELS === */
        .panel {
          background: linear-gradient(135deg, var(--wood-medium) 0%, var(--wood-dark) 100%);
          border: var(--border-wood);
          border-radius: 16px;
          padding: 40px;
          box-shadow: var(--shadow-hard);
          position: relative;
          overflow: hidden;
        }

        .panel::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: var(--wood-grain);
          opacity: 0.3;
          pointer-events: none;
        }

        .panel-content {
          position: relative;
          z-index: 1;
        }

        .section-title {
          font-family: var(--font-heading);
          font-size: 2.5rem;
          color: var(--metal-gold);
          margin-bottom: 30px;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
          letter-spacing: 2px;
        }

        /* === COLOR PALETTE === */
        .color-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 24px;
          margin-bottom: 40px;
        }

        .color-card {
          background: var(--wood-light);
          border-radius: 12px;
          overflow: hidden;
          box-shadow: var(--shadow-medium);
          border: 2px solid var(--wood-dark);
          transition: transform 0.3s ease;
        }

        .color-card:hover {
          transform: scale(1.05) rotate(2deg);
          box-shadow: var(--shadow-hard);
        }

        .color-swatch {
          height: 120px;
          position: relative;
          border-bottom: 3px solid var(--wood-dark);
        }

        .color-swatch::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: var(--leather-texture);
          opacity: 0.15;
        }

        .color-info {
          padding: 16px;
          background: rgba(0, 0, 0, 0.3);
        }

        .color-name {
          font-family: var(--font-heading);
          font-size: 1.1rem;
          color: var(--card-cream);
          margin-bottom: 6px;
        }

        .color-value {
          font-family: 'Courier New', monospace;
          font-size: 0.85rem;
          color: var(--wood-highlight);
        }

        /* === TYPOGRAPHY === */
        .type-sample {
          background: rgba(0, 0, 0, 0.3);
          padding: 30px;
          border-radius: 12px;
          margin-bottom: 24px;
          border: 2px solid var(--wood-dark);
        }

        .display-text {
          font-family: var(--font-display);
          font-size: 3.5rem;
          color: var(--metal-gold);
          text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.5);
          margin-bottom: 12px;
          letter-spacing: 3px;
        }

        .heading-text {
          font-family: var(--font-heading);
          font-size: 2.5rem;
          color: var(--gaucho-yellow);
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
          margin-bottom: 12px;
          letter-spacing: 2px;
        }

        .body-text {
          font-family: var(--font-body);
          font-size: 1.1rem;
          line-height: 1.8;
          color: var(--card-cream);
        }

        /* === COMPONENTS === */
        .components-grid {
          display: grid;
          gap: 40px;
        }

        /* Botão Gaúcho */
        .btn-gaucho {
          font-family: var(--font-heading);
          font-size: 1.3rem;
          padding: 16px 40px;
          background: linear-gradient(180deg, var(--gaucho-red), #8B1A1A);
          color: var(--card-white);
          border: 3px solid var(--wood-dark);
          border-radius: 8px;
          cursor: pointer;
          box-shadow: 
            var(--shadow-medium),
            inset 0 1px 0 rgba(255, 255, 255, 0.3);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        .btn-gaucho::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          background: rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }

        .btn-gaucho:hover::before {
          width: 300px;
          height: 300px;
        }

        .btn-gaucho:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-hard), var(--glow-red);
          border-color: var(--gaucho-yellow);
        }

        .btn-gaucho:active {
          transform: translateY(-1px);
        }

        /* Mesa de Jogo */
        .game-table {
          background: radial-gradient(ellipse at center, var(--felt-green), var(--felt-dark));
          border: 12px solid var(--wood-dark);
          border-radius: 50%;
          width: 100%;
          max-width: 500px;
          aspect-ratio: 1;
          margin: 0 auto;
          box-shadow: 
            var(--shadow-hard),
            inset 0 0 100px rgba(0, 0, 0, 0.4);
          position: relative;
          overflow: hidden;
        }

        .game-table::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 80%;
          height: 80%;
          transform: translate(-50%, -50%);
          border: 2px dashed var(--rope);
          border-radius: 50%;
          opacity: 0.3;
        }

        .game-table::after {
          content: 'TRUCO';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-family: var(--font-display);
          font-size: 3rem;
          color: var(--rope);
          opacity: 0.2;
          letter-spacing: 8px;
        }

        /* === CARTAS === */
        .cards-showcase {
          display: flex;
          gap: 30px;
          justify-content: center;
          flex-wrap: wrap;
          padding: 40px 0;
        }

        .playing-card {
          width: 140px;
          height: 200px;
          background: linear-gradient(135deg, var(--card-white), var(--card-cream));
          border: 4px solid var(--wood-dark);
          border-radius: 12px;
          box-shadow: 
            var(--shadow-hard),
            inset 0 0 20px rgba(0, 0, 0, 0.05);
          position: relative;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .playing-card::before {
          content: '';
          position: absolute;
          top: 8px;
          left: 8px;
          right: 8px;
          bottom: 8px;
          border: 2px solid var(--metal-gold);
          border-radius: 8px;
          opacity: 0.3;
        }

        .playing-card:hover {
          transform: translateY(-20px) rotate(5deg) scale(1.1);
          box-shadow: 
            0 20px 40px rgba(0, 0, 0, 0.5),
            var(--glow-gold),
            inset 0 0 20px rgba(255, 179, 0, 0.1);
        }

        .card-value {
          font-family: var(--font-display);
          font-size: 3.5rem;
          font-weight: 900;
          z-index: 1;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
        }

        .card-suit {
          font-size: 2.5rem;
          z-index: 1;
          filter: drop-shadow(2px 2px 3px rgba(0, 0, 0, 0.2));
        }

        .card-red { color: var(--gaucho-red); }
        .card-black { color: var(--wood-dark); }

        /* Carta virada (verso) */
        .card-back {
          background: linear-gradient(135deg, var(--gaucho-red), #6D1B1B);
          position: relative;
          overflow: hidden;
        }

        .card-back::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: 
            repeating-linear-gradient(
              45deg,
              transparent,
              transparent 10px,
              rgba(255, 179, 0, 0.1) 10px,
              rgba(255, 179, 0, 0.1) 20px
            ),
            repeating-linear-gradient(
              -45deg,
              transparent,
              transparent 10px,
              rgba(255, 179, 0, 0.1) 10px,
              rgba(255, 179, 0, 0.1) 20px
            );
        }

        .card-back::after {
          content: '🐴';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 4rem;
          opacity: 0.3;
        }

        /* === DECORATIVE ELEMENTS === */
        .mate-decoration {
          position: fixed;
          bottom: 40px;
          right: 40px;
          width: 100px;
          height: 100px;
          background: linear-gradient(135deg, var(--gaucho-green), #1B4D1B);
          border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
          border: 4px solid var(--wood-dark);
          box-shadow: var(--shadow-hard);
          opacity: 0.6;
          z-index: 1000;
          animation: float 4s ease-in-out infinite;
        }

        .mate-decoration::before {
          content: '';
          position: absolute;
          top: -15px;
          left: 50%;
          transform: translateX(-50%);
          width: 20px;
          height: 30px;
          background: var(--metal-bronze);
          border-radius: 4px;
          box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.3);
        }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(5deg); }
        }

        /* === RESPONSIVE === */
        @media (max-width: 768px) {
          .design-system {
            padding: 40px 20px;
          }

          .logo {
            font-size: 3rem;
          }

          .tagline {
            font-size: 1.2rem;
          }

          .tabs {
            flex-direction: column;
          }

          .panel {
            padding: 24px;
          }

          .playing-card {
            width: 100px;
            height: 145px;
          }

          .card-value {
            font-size: 2.5rem;
          }

          .card-suit {
            font-size: 1.8rem;
          }

          .mate-decoration {
            display: none;
          }
        }

        /* === ANIMATIONS === */
        @keyframes dealCard {
          from {
            transform: translateY(-200px) rotate(-180deg);
            opacity: 0;
          }
          to {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
        }

        .playing-card {
          animation: dealCard 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        .playing-card:nth-child(1) { animation-delay: 0s; }
        .playing-card:nth-child(2) { animation-delay: 0.15s; }
        .playing-card:nth-child(3) { animation-delay: 0.3s; }
        .playing-card:nth-child(4) { animation-delay: 0.45s; }
        .playing-card:nth-child(5) { animation-delay: 0.6s; }
      `}</style>

      {/* HEADER */}
      <header className="header">
        <h1 className="logo">TRUCO GAÚCHO</h1>
        <p className="tagline">Design System Tradicionalista</p>
      </header>

      {/* TABS */}
      <div className="tabs">
        {['colors', 'typography', 'components', 'cards'].map(tab => (
          <button
            key={tab}
            className={`tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'colors' && '🎨 Paleta de Cores'}
            {tab === 'typography' && '✍️ Tipografia'}
            {tab === 'components' && '🧩 Componentes'}
            {tab === 'cards' && '🃏 Cartas'}
          </button>
        ))}
      </div>

      {/* PANELS */}
      {activeTab === 'colors' && (
        <div className="panel">
          <div className="panel-content">
            <h2 className="section-title">Paleta de Cores</h2>
            
            <div className="color-grid">
              <div className="color-card">
                <div className="color-swatch" style={{ background: '#3E2723' }}></div>
                <div className="color-info">
                  <div className="color-name">Ipê Escuro</div>
                  <div className="color-value">#3E2723</div>
                </div>
              </div>

              <div className="color-card">
                <div className="color-swatch" style={{ background: '#5D4037' }}></div>
                <div className="color-info">
                  <div className="color-name">Cedro</div>
                  <div className="color-value">#5D4037</div>
                </div>
              </div>

              <div className="color-card">
                <div className="color-swatch" style={{ background: '#8D6E63' }}></div>
                <div className="color-info">
                  <div className="color-name">Pinus Claro</div>
                  <div className="color-value">#8D6E63</div>
                </div>
              </div>

              <div className="color-card">
                <div className="color-swatch" style={{ background: '#C62828' }}></div>
                <div className="color-info">
                  <div className="color-name">Vermelho Gaúcho</div>
                  <div className="color-value">#C62828</div>
                </div>
              </div>

              <div className="color-card">
                <div className="color-swatch" style={{ background: '#2E7D32' }}></div>
                <div className="color-info">
                  <div className="color-name">Verde Mate</div>
                  <div className="color-value">#2E7D32</div>
                </div>
              </div>

              <div className="color-card">
                <div className="color-swatch" style={{ background: '#F9A825' }}></div>
                <div className="color-info">
                  <div className="color-name">Amarelo Ouro</div>
                  <div className="color-value">#F9A825</div>
                </div>
              </div>

              <div className="color-card">
                <div className="color-swatch" style={{ background: '#6D4C41' }}></div>
                <div className="color-info">
                  <div className="color-name">Couro Curtido</div>
                  <div className="color-value">#6D4C41</div>
                </div>
              </div>

              <div className="color-card">
                <div className="color-swatch" style={{ background: '#1B5E20' }}></div>
                <div className="color-info">
                  <div className="color-name">Feltro Verde</div>
                  <div className="color-value">#1B5E20</div>
                </div>
              </div>

              <div className="color-card">
                <div className="color-swatch" style={{ background: '#FFB300' }}></div>
                <div className="color-info">
                  <div className="color-name">Ouro Metal</div>
                  <div className="color-value">#FFB300</div>
                </div>
              </div>

              <div className="color-card">
                <div className="color-swatch" style={{ background: '#D4A574' }}></div>
                <div className="color-info">
                  <div className="color-name">Corda de Laço</div>
                  <div className="color-value">#D4A574</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'typography' && (
        <div className="panel">
          <div className="panel-content">
            <h2 className="section-title">Tipografia</h2>
            
            <div className="type-sample">
              <div className="display-text">Rye Display</div>
              <p style={{ fontFamily: 'var(--font-body)', color: 'var(--wood-highlight)' }}>
                Fonte display para títulos principais. Personalidade forte e marcante, inspirada no velho oeste.
              </p>
            </div>

            <div className="type-sample">
              <div className="heading-text">Pirata One Headings</div>
              <p style={{ fontFamily: 'var(--font-body)', color: 'var(--wood-highlight)' }}>
                Fonte para subtítulos e elementos de destaque. Tom aventureiro e tradicional.
              </p>
            </div>

            <div className="type-sample">
              <div className="body-text">
                <strong>Merriweather Body Text</strong>
                <br /><br />
                O Truco Gaúcho é mais que um jogo - é uma tradição cultural profundamente enraizada 
                no Rio Grande do Sul. Esta tipografia serif traz seriedade e legibilidade, perfeita 
                para textos longos enquanto mantém o caráter artesanal do design.
                <br /><br />
                Cada elemento tipográfico foi escolhido para evocar a autenticidade da cultura gaúcha, 
                combinando tradição com legibilidade moderna.
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'components' && (
        <div className="panel">
          <div className="panel-content">
            <h2 className="section-title">Componentes</h2>
            
            <div className="components-grid">
              {/* Botões */}
              <div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', marginBottom: '20px', color: 'var(--gaucho-yellow)' }}>
                  Botões de Ação
                </h3>
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                  <button className="btn-gaucho">TRUCO!</button>
                  <button className="btn-gaucho" style={{ background: 'linear-gradient(180deg, var(--gaucho-green), #1B5E20)' }}>
                    ENVIDO!
                  </button>
                  <button className="btn-gaucho" style={{ background: 'linear-gradient(180deg, var(--gaucho-yellow), var(--metal-bronze))' }}>
                    JOGAR
                  </button>
                </div>
              </div>

              {/* Mesa de Jogo */}
              <div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', marginBottom: '20px', color: 'var(--gaucho-yellow)' }}>
                  Mesa de Jogo
                </h3>
                <div className="game-table"></div>
              </div>

              {/* Placar */}
              <div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', marginBottom: '20px', color: 'var(--gaucho-yellow)' }}>
                  Placar Tradicional
                </h3>
                <div style={{
                  background: 'linear-gradient(180deg, var(--wood-light), var(--wood-medium))',
                  border: 'var(--border-carved)',
                  borderRadius: '16px',
                  padding: '30px',
                  display: 'flex',
                  justifyContent: 'space-around',
                  boxShadow: 'var(--shadow-hard)',
                  maxWidth: '400px'
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', color: 'var(--card-cream)', marginBottom: '10px' }}>
                      VOCÊ
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '4rem', color: 'var(--metal-gold)', textShadow: '3px 3px 6px rgba(0,0,0,0.5)' }}>
                      9
                    </div>
                  </div>
                  <div style={{ width: '3px', background: 'var(--rope)', boxShadow: '0 0 10px rgba(0,0,0,0.3)' }}></div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', color: 'var(--card-cream)', marginBottom: '10px' }}>
                      OPONENTE
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '4rem', color: 'var(--metal-gold)', textShadow: '3px 3px 6px rgba(0,0,0,0.5)' }}>
                      7
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="panel">
          <div className="panel-content">
            <h2 className="section-title">Cartas do Jogo</h2>
            
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', marginBottom: '30px', color: 'var(--gaucho-yellow)', textAlign: 'center' }}>
              Manilhas Tradicionais
            </h3>
            
            <div className="cards-showcase">
              {/* Zap - 4 de Paus */}
              <div className="playing-card">
                <div className="card-value card-black">4</div>
                <div className="card-suit">♣</div>
                <div style={{ 
                  position: 'absolute', 
                  bottom: '8px', 
                  fontSize: '0.7rem', 
                  fontFamily: 'var(--font-heading)',
                  color: 'var(--wood-dark)',
                  opacity: 0.6
                }}>
                  ZAP
                </div>
              </div>

              {/* Espadilha - 7 de Espadas */}
              <div className="playing-card">
                <div className="card-value card-black">7</div>
                <div className="card-suit">♠</div>
                <div style={{ 
                  position: 'absolute', 
                  bottom: '8px', 
                  fontSize: '0.7rem', 
                  fontFamily: 'var(--font-heading)',
                  color: 'var(--wood-dark)',
                  opacity: 0.6
                }}>
                  ESPADILHA
                </div>
              </div>

              {/* Escopão - Ás de Espadas */}
              <div className="playing-card">
                <div className="card-value card-black">A</div>
                <div className="card-suit">♠</div>
                <div style={{ 
                  position: 'absolute', 
                  bottom: '8px', 
                  fontSize: '0.7rem', 
                  fontFamily: 'var(--font-heading)',
                  color: 'var(--wood-dark)',
                  opacity: 0.6
                }}>
                  ESCOPÃO
                </div>
              </div>

              {/* Pica-Fumo - 7 de Ouros */}
              <div className="playing-card">
                <div className="card-value card-red">7</div>
                <div className="card-suit card-red">♦</div>
                <div style={{ 
                  position: 'absolute', 
                  bottom: '8px', 
                  fontSize: '0.7rem', 
                  fontFamily: 'var(--font-heading)',
                  color: 'var(--gaucho-red)',
                  opacity: 0.6
                }}>
                  PICA-FUMO
                </div>
              </div>

              {/* Carta virada (verso) */}
              <div className="playing-card card-back">
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  fontFamily: 'var(--font-display)',
                  fontSize: '2rem',
                  color: 'var(--metal-gold)',
                  letterSpacing: '4px',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                  zIndex: 2
                }}>
                  TG
                </div>
              </div>
            </div>

            <div style={{ marginTop: '60px' }}>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', marginBottom: '30px', color: 'var(--gaucho-yellow)', textAlign: 'center' }}>
                Cartas Altas
              </h3>
              
              <div className="cards-showcase">
                <div className="playing-card">
                  <div className="card-value card-black">3</div>
                  <div className="card-suit">♣</div>
                </div>

                <div className="playing-card">
                  <div className="card-value card-red">2</div>
                  <div className="card-suit card-red">♥</div>
                </div>

                <div className="playing-card">
                  <div className="card-value card-red">A</div>
                  <div className="card-suit card-red">♦</div>
                </div>

                <div className="playing-card">
                  <div className="card-value card-black">K</div>
                  <div className="card-suit">♠</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Decoração de Mate */}
      <div className="mate-decoration"></div>
    </div>
  );
};

export default TrucoGauchoDesignSystem;
