// ==UserScript==
// @name         Quizizz Bypass (Groq Version)
// @version      36.0
// @description  Resolve questões do Quizizz usando a API da Groq (GRATUITA, SEM CARTÃO!)
// @author       k9 and dogTDC
// @icon         https://tse1.mm.bing.net/th/id/OIP.Ydweh29BuHk_PGD4dGJXbAHaHa?rs=1&pid=ImgDetMain&o=7&rm=3
// @match        https://wayground.com/join/game/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const GROQ_API_KEYS = [
        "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",
        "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",
        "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"
    ];
    let currentApiKeyIndex = 0;
    let lastAiResponse = '';

    // =================== Funções existentes do script ===================
    // (Mantidas todas, apenas removendo trechos de interface original para a nova)
    // ... [mantém todo o código de extrairDadosDaQuestao, obterRespostaDaIA, performAction, resolverQuestao, fetchWithTimeout]

    // =================== Nova Aparência do Painel ===================
    function criarFloatingPanel() {
        if (document.getElementById('k9-floating-panel')) return;

        const panel = document.createElement('div');
        panel.id = 'k9-floating-panel';
        Object.assign(panel.style, {
            position: 'fixed', bottom: '20px', right: '20px', zIndex: '2147483647',
            display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: '10px',
            padding: '12px', backgroundColor: 'rgba(30, 20, 60, 0.65)',
            backdropFilter: 'blur(12px)', webkitBackdropFilter: 'blur(12px)',
            borderRadius: '20px', boxShadow: '0 12px 30px rgba(0,0,0,0.4)',
            transition: 'transform 0.3s ease-out, opacity 0.3s ease-out',
            transform: 'translateY(20px)', opacity: '0'
        });

        // Visualizador da resposta da IA
        const responseViewer = document.createElement('div');
        responseViewer.id = 'ai-response-viewer';
        Object.assign(responseViewer.style, {
            display: 'none', position: 'absolute', bottom: 'calc(100% + 10px)', right: '0',
            width: '320px', maxHeight: '220px', overflowY: 'auto',
            background: 'rgba(15, 10, 40, 0.9)', backdropFilter: 'blur(6px)',
            borderRadius: '12px', border: '1px solid rgba(200, 200, 255, 0.2)',
            padding: '12px', color: '#e0e0ff', fontSize: '13px',
            fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.3)'
        });
        panel.appendChild(responseViewer);

        // Botão ver resposta
        const viewResponseBtn = document.createElement('button');
        viewResponseBtn.id = 'view-raw-response-btn';
        viewResponseBtn.innerText = 'Ver Resposta da IA';
        Object.assign(viewResponseBtn.style, {
            background: 'rgba(70, 40, 120, 0.6)',
            border: 'none', color: '#d0d0ff',
            padding: '6px 12px', borderRadius: '10px',
            fontSize: '12px', cursor: 'pointer', transition: 'all 0.2s ease'
        });
        viewResponseBtn.addEventListener('click', () => {
            responseViewer.style.display = responseViewer.style.display === 'block' ? 'none' : 'block';
            if(responseViewer.style.display === 'block') responseViewer.innerText = lastAiResponse || "Nenhuma resposta da IA recebida.";
        });
        panel.appendChild(viewResponseBtn);

        // Botão resolver questão
        const button = document.createElement('button');
        button.id = 'ai-solver-button';
        button.innerHTML = '⚡ Resolver com Groq';
        Object.assign(button.style, {
            background: 'linear-gradient(135deg, #7c2bff, #4f46e5)',
            border: 'none', borderRadius: '14px', color: 'white',
            cursor: 'pointer', fontSize: '15px', fontWeight: '600',
            padding: '12px 24px', boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            transition: 'all 0.2s ease'
        });
        button.addEventListener('mouseover', () => { button.style.transform = 'translateY(-2px)'; button.style.boxShadow = '0 6px 18px rgba(0,0,0,0.35)'; });
        button.addEventListener('mouseout', () => { button.style.transform = 'translateY(0)'; button.style.boxShadow = '0 4px 14px rgba(0,0,0,0.3)'; });
        button.addEventListener('mousedown', () => { button.style.transform = 'translateY(1px)'; button.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)'; });
        button.addEventListener('mouseup', () => { button.style.transform = 'translateY(-2px)'; button.style.boxShadow = '0 6px 18px rgba(0,0,0,0.35)'; });
        button.addEventListener('click', resolverQuestao);
        panel.appendChild(button);

        // Créditos e Discord
        const credit = document.createElement('div');
        credit.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 4px; align-items: flex-end; font-size: 12px; color: rgba(220,220,255,0.7);">
                <span>Author: k9 and dogTDC</span>
                <div style="display: flex; gap: 6px; align-items: center;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 3.5c-1.5 1.5-4.5 4.5-7 6-2.5-1.5-5.5-4.5-7-6C3 2 1 3 1 4.5v15c0 1.5 2 2.5 4 1.5 1.5-0.5 4-1.5 7-1.5s5.5 1 7 1.5c2 1 4 0 4-1.5v-15c0-1.5-2-2.5-4-1.5z"/>
                    </svg>
                    <a href="https://discord.gg/bgFarV2ST" target="_blank" style="color: inherit;">Discord 1</a>
                    <a href="https://discord.gg/CVQsqrgc" target="_blank" style="color: inherit;">Discord 2</a>
                </div>
            </div>
        `;
        panel.appendChild(credit);

        document.body.appendChild(panel);
        setTimeout(() => { panel.style.transform = 'translateY(0)'; panel.style.opacity = '1'; }, 100);
    }

    setTimeout(criarFloatingPanel, 2000);
})();