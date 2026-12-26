/* NYX GO — NYX SECRETARY INFINITY foundation.
 * First increment: existing NYX chat endpoint, browser speech, device-local tasks and contacts.
 * Gmail OAuth, automated telephony and calendar sync remain pending until configured and tested.
 */
(() => {
  'use strict';
  const TASKS_KEY = 'nyx.secretary.tasks.v1';
  const CONTACTS_KEY = 'nyx.secretary.contacts.v1';
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read = key => { try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };

  function mount() {
    if ($('nyx-secretary')) return;
    const research = $('research');
    if (!research) return;
    const section = document.createElement('section');
    section.id = 'secretary';
    section.className = 'panel nyx-secretary';
    section.innerHTML = \`
      <style>
        .nyx-secretary{border-color:#70404a;background:linear-gradient(145deg,#1b1012,#0b0b0b)}
        .nyx-secretary .sec-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
        .nyx-secretary .sec-card{min-width:0;padding:13px;border:1px solid #493036;border-radius:13px;background:#120e0f}
        .nyx-secretary .sec-muted{color:#b7b0b0;font-size:12px}
        .nyx-secretary .sec-chat{height:240px;overflow:auto;padding:11px;background:#080808;border:1px solid #39272b;border-radius:12px}
        .nyx-secretary .sec-message{margin:0 0 10px;white-space:pre-wrap;overflow-wrap:anywhere}
        .nyx-secretary .sec-message strong{color:#ff7182}
        .nyx-secretary .sec-actions{display:flex;gap:8px;flex-wrap:wrap}
        .nyx-secretary .sec-actions button{margin-top:5px}
        .nyx-secretary .sec-list{display:grid;gap:7px;margin-top:10px}
        .nyx-secretary .sec-item{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:9px;border:1px solid #39272b;border-radius:10px;background:#0d0b0b}
        .nyx-secretary .sec-item small{display:block;color:#b7b0b0}
        .nyx-secretary .sec-item button{padding:6px 9px;font-size:11px}
        .nyx-secretary .sec-status{padding:10px;border:1px solid #5b4929;border-radius:11px;background:#241d11;color:#f3d9a1;font-size:12px}
        .nyx-secretary label{display:block}
        .nyx-secretary input,.nyx-secretary textarea{margin-bottom:7px}
      </style>
      <div class="eyebrow">NYX OMNI · SECRÉTARIAT INFINITY</div>
      <h2>Ta secrétaire personnelle</h2>
      <p class="sec-muted">Parle ou écris à NYX. Cette première version utilise le moteur conversationnel existant, la voix disponible dans ton navigateur et des listes enregistrées sur cet appareil.</p>
      <div class="sec-grid">
        <div class="sec-card">
          <h3>💬 Conversation naturelle</h3>
          <div id="nyx-sec-chat" class="sec-chat" role="log" aria-live="polite"><p class="sec-message"><strong>NYX :</strong> Bonjour ! Je suis là. Tu peux me parler de ton travail ou simplement discuter avec moi. 😊</p></div>
          <label for="nyx-sec-message">Ton message</label>
          <textarea id="nyx-sec-message" rows="2" placeholder="Bonjour NYX, peux-tu m'aider à organiser ma journée ?"></textarea>
          <div class="sec-actions"><button id="nyx-sec-send">Envoyer</button><button id="nyx-sec-listen" class="secondary" type="button">🎙️ Parler</button><button id="nyx-sec-stop" class="secondary" type="button">Arrêter la voix</button></div>
          <p id="nyx-sec-voice-status" class="sec-muted">Microphone activé uniquement lorsque tu appuies sur « Parler ».</p>
        </div>
        <div class="sec-card">
          <h3>📋 Mes tâches</h3>
          <label for="nyx-sec-task">Nouvelle tâche</label><input id="nyx-sec-task" maxlength="180" placeholder="Ex. Préparer le dossier partenaire">
          <div class="sec-actions"><button id="nyx-sec-add-task">Ajouter la tâche</button></div><div id="nyx-sec-tasks" class="sec-list"></div>
          <p class="sec-muted">Tâches conservées localement sur cet appareil, sans synchronisation serveur.</p>
        </div>
        <div class="sec-card">
          <h3>🌍 Carnet de contacts</h3>
          <label for="nyx-sec-contact-name">Nom ou entreprise</label><input id="nyx-sec-contact-name" maxlength="120" placeholder="Entreprise / interlocuteur">
          <label for="nyx-sec-contact-email">E-mail professionnel</label><input id="nyx-sec-contact-email" type="email" maxlength="254" placeholder="contact@entreprise.com">
          <label for="nyx-sec-contact-phone">Téléphone (facultatif)</label><input id="nyx-sec-contact-phone" type="tel" maxlength="40" placeholder="+33…">
          <div class="sec-actions"><button id="nyx-sec-add-contact">Enregistrer le contact</button></div><div id="nyx-sec-contacts" class="sec-list"></div>
          <p class="sec-muted">Contacts stockés localement. Aucun appel ni e-mail n'est envoyé automatiquement.</p>
        </div>
        <div class="sec-card">
          <h3>📨 Courrier officiel</h3><p><strong>contact.nyxomni@gmail.com</strong></p>
          <p class="sec-status">Gmail : adresse indiquée, mais connexion OAuth et accès à la boîte non configurés.</p>
          <div class="sec-actions"><a href="mailto:contact.nyxomni@gmail.com"><button type="button">Ouvrir un nouveau mail</button></a></div>
          <p class="sec-muted">Ouvre l'application e-mail du téléphone. NYX ne lit pas encore les messages.</p>
        </div>
        <div class="sec-card">
          <h3>📞 Appels professionnels</h3><p class="sec-status">Téléphonie IA : non connectée.</p>
          <p class="sec-muted">Les appels automatisés nécessitent un fournisseur téléphonique, une configuration serveur et des règles de consentement. NYX ne prétend pas appeler avant installation et test.</p>
        </div>
        <div class="sec-card">
          <h3>🛡️ Contrôle et confidentialité</h3>
          <p class="sec-muted">Aucune écoute permanente. Le microphone démarre seulement après ton action. Les listes locales restent dans le stockage de l'application jusqu'à leur suppression ou à l'effacement des données.</p>
          <p class="sec-muted">Les contrats, paiements et engagements externes nécessitent une validation adaptée.</p>
        </div>
      </div>
      <p id="nyx-sec-main-status" class="sec-status" style="margin-top:12px">Initialisation du secrétariat…</p>
    \`;
    research.parentNode.insertBefore(section, research);

    let history = [];
    let recognition = null;
    const chat = $('nyx-sec-chat');
    const status = $('nyx-sec-main-status');

    function addMessage(who, text) {
      const p = document.createElement('p'); p.className = 'sec-message';
      const strong = document.createElement('strong'); strong.textContent = who + ' : ';
      p.appendChild(strong); p.appendChild(document.createTextNode(String(text || '')));
      chat.appendChild(p); chat.scrollTop = chat.scrollHeight;
    }
    function speak(text) {
      if (!('speechSynthesis' in window)) { $('nyx-sec-voice-status').textContent = 'Lecture vocale indisponible sur ce navigateur.'; return; }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(String(text || '')); utterance.lang = 'fr-FR';
      const french = window.speechSynthesis.getVoices().filter(v => /^fr([-_]|$)/i.test(v.lang));
      const voice = french.find(v => /female|femme|audrey|amelie|marie|julie|lea|celine|hortense/i.test(v.name)) || french[0];
      if (voice) utterance.voice = voice;
      window.speechSynthesis.speak(utterance);
    }
    async function send() {
      const input = $('nyx-sec-message'); const text = input.value.trim(); if (!text) return;
      input.value = ''; addMessage('Toi', text);
      history.push({role:'user',content:text}); history = history.slice(-10);
      $('nyx-sec-send').disabled = true; status.textContent = 'NYX prépare sa réponse…';
      const context = 'Tu es NYX, secrétaire IA de NYX OMNI intégrée à NYX GO. Réponds en français naturel, chaleureux, fluide et spontané, sans être mécanique. Tu peux discuter librement et faire preuve d’humour avec tact. Sois transparente : tu ne peux pas lire Gmail, envoyer des e-mails, passer des appels, créer des rendez-vous ou effectuer des actions externes sans outils réellement connectés et autorisés. Ne prétends jamais avoir effectué une action non réalisée. Pour les contrats, paiements et engagements, demande validation. Demande utilisateur : ';
      try {
        if (!window.GhostBusNYX || typeof window.GhostBusNYX.askNYX !== 'function') throw new Error('Moteur conversationnel NYX indisponible.');
        const answer = await window.GhostBusNYX.askNYX(context + text, history.slice(0,-1));
        const reply = answer && answer.text ? answer.text : 'Je n’ai pas reçu de réponse exploitable.';
        history.push({role:'assistant',content:reply}); history = history.slice(-10);
        addMessage('NYX', reply);
        status.textContent = 'Moteur NYX connecté pour cette réponse · ' + (answer.engine || answer.model || 'moteur existant');
        speak(reply);
      } catch (error) {
        addMessage('NYX', 'Je n’arrive pas à joindre le moteur NYX pour le moment. ' + (error.message || 'Connexion indisponible.') + ' Tu peux réessayer.');
        status.textContent = 'Conversation IA distante indisponible. La voix locale peut rester disponible.';
      } finally { $('nyx-sec-send').disabled = false; }
    }
    $('nyx-sec-send').addEventListener('click', send);
    $('nyx-sec-message').addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(); } });
    $('nyx-sec-stop').addEventListener('click', () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (recognition) { try { recognition.stop(); } catch {} }
      $('nyx-sec-voice-status').textContent = 'Voix arrêtée.';
    });
    $('nyx-sec-listen').addEventListener('click', () => {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) { $('nyx-sec-voice-status').textContent = 'Reconnaissance vocale non prise en charge ici. Tu peux écrire et utiliser la lecture vocale si disponible.'; return; }
      if (recognition) { try { recognition.stop(); } catch {} }
      recognition = new SpeechRecognition(); recognition.lang = 'fr-FR'; recognition.interimResults = false; recognition.maxAlternatives = 1;
      recognition.onstart = () => { $('nyx-sec-voice-status').textContent = 'Je t’écoute…'; };
      recognition.onresult = event => {
        const transcript = event.results && event.results[0] && event.results[0][0] ? event.results[0][0].transcript : '';
        $('nyx-sec-message').value = transcript; if (transcript) send();
      };
      recognition.onerror = event => { $('nyx-sec-voice-status').textContent = 'Reconnaissance vocale : ' + (event.error || 'indisponible') + '.'; };
      recognition.onend = () => { $('nyx-sec-voice-status').textContent = 'Écoute terminée.'; };
      try { recognition.start(); } catch (error) { $('nyx-sec-voice-status').textContent = 'Microphone indisponible : ' + (error.message || 'erreur'); }
    });

    function renderTasks() {
      const root = $('nyx-sec-tasks'); const rows = read(TASKS_KEY); root.replaceChildren();
      if (!rows.length) { root.textContent = 'Aucune tâche enregistrée.'; return; }
      rows.forEach(task => {
        const item = document.createElement('div'); item.className = 'sec-item';
        const label = document.createElement('div'); label.innerHTML = '<strong>' + esc(task.title) + '</strong><small>' + (task.done ? 'Terminée' : 'À faire') + '</small>';
        const actions = document.createElement('div'); const toggle = document.createElement('button'); toggle.className='secondary'; toggle.textContent=task.done?'Rouvrir':'Terminer';
        toggle.addEventListener('click', () => { write(TASKS_KEY, read(TASKS_KEY).map(x => x.id===task.id?{...x,done:!x.done}:x)); renderTasks(); });
        const remove = document.createElement('button'); remove.className='secondary'; remove.textContent='×'; remove.setAttribute('aria-label','Supprimer la tâche');
        remove.addEventListener('click', () => { write(TASKS_KEY,read(TASKS_KEY).filter(x=>x.id!==task.id)); renderTasks(); });
        actions.append(toggle,remove); item.append(label,actions); root.appendChild(item);
      });
    }
    $('nyx-sec-add-task').addEventListener('click', () => {
      const field=$('nyx-sec-task'), title=field.value.trim(); if(!title)return;
      const rows=read(TASKS_KEY); rows.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),title,done:false,createdAt:new Date().toISOString()});
      if(!write(TASKS_KEY,rows.slice(-200))){status.textContent='Stockage local indisponible : tâche non enregistrée.';return;}
      field.value='';renderTasks();
    });
    function renderContacts() {
      const root=$('nyx-sec-contacts'),rows=read(CONTACTS_KEY);root.replaceChildren();
      if(!rows.length){root.textContent='Aucun contact enregistré.';return;}
      rows.forEach(contact=>{
        const item=document.createElement('div');item.className='sec-item';
        const label=document.createElement('div');label.innerHTML='<strong>'+esc(contact.name)+'</strong><small>'+esc(contact.email||'E-mail non renseigné')+(contact.phone?' · '+esc(contact.phone):'')+'</small>';
        const remove=document.createElement('button');remove.className='secondary';remove.textContent='×';remove.setAttribute('aria-label','Supprimer le contact');
        remove.addEventListener('click',()=>{write(CONTACTS_KEY,read(CONTACTS_KEY).filter(x=>x.id!==contact.id));renderContacts();});
        item.append(label,remove);root.appendChild(item);
      });
    }
    $('nyx-sec-add-contact').addEventListener('click',()=>{
      const name=$('nyx-sec-contact-name').value.trim(),email=$('nyx-sec-contact-email').value.trim(),phone=$('nyx-sec-contact-phone').value.trim();
      if(!name||(!email&&!phone)){status.textContent='Indique un nom et au moins un e-mail ou téléphone.';return;}
      if(email&&!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)){status.textContent='Adresse e-mail invalide.';return;}
      const rows=read(CONTACTS_KEY);rows.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name,email,phone,createdAt:new Date().toISOString()});
      if(!write(CONTACTS_KEY,rows.slice(-500))){status.textContent='Stockage local indisponible : contact non enregistré.';return;}
      $('nyx-sec-contact-name').value='';$('nyx-sec-contact-email').value='';$('nyx-sec-contact-phone').value='';renderContacts();
    });
    renderTasks(); renderContacts();
    status.textContent='Secrétariat première étape chargé. Le moteur IA, Gmail et la téléphonie affichent leur état réel à l’utilisation.';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
