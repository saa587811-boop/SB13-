/* NYX GO — INFINITY CREATIVE STUDIO
 * First local-first photo/video editing increment.
 * No uploads, new API endpoints, backend services, or external media engines.
 */
(() => {
  'use strict';

  const mount = () => {
    if (document.getElementById('nyx-infinity-creative-studio')) return;
    const footer = document.querySelector('footer');
    if (!footer) return;

    const style = document.createElement('style');
    style.textContent = `
      #nyx-infinity-creative-studio .creative-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}
      #nyx-infinity-creative-studio .creative-card{border:1px solid #493036;border-radius:13px;background:#120e0f;padding:12px}
      #nyx-infinity-creative-studio .creative-card strong{display:block;font-size:13px}
      #nyx-infinity-creative-studio .creative-card small{display:block;color:#b7b0b0;font-size:11px;margin-top:4px}
      #nyx-infinity-creative-studio .creative-badge{display:inline-block;margin-top:8px;border:1px solid #6a542d;border-radius:99px;padding:3px 8px;color:#ffe0a2;font-size:10px}
      #nyx-infinity-creative-studio .creative-badge.ready{border-color:#286143;color:#b6f4ce}
      #nyx-infinity-creative-studio .creative-preview{display:grid;place-items:center;min-height:180px;background:#050505;border:1px solid #3d2429;border-radius:13px;overflow:hidden;margin-top:10px}
      #nyx-infinity-creative-studio canvas{display:block;width:100%;max-height:520px;object-fit:contain}
      #nyx-infinity-creative-studio video{display:block;width:100%;max-height:320px;background:#000;border-radius:12px;margin-top:10px}
      #nyx-infinity-creative-studio [hidden]{display:none!important}
      #nyx-infinity-creative-studio .creative-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
      #nyx-infinity-creative-studio .creative-muted{color:#b7b0b0;font-size:12px}
      #nyx-infinity-creative-studio .creative-field{min-width:0;flex:1}
      #nyx-infinity-creative-studio .creative-field label{display:block}
      #nyx-infinity-creative-studio .creative-row{display:flex;gap:10px;flex-wrap:wrap}
      #nyx-infinity-creative-studio .creative-row>*{min-width:180px;flex:1}
    `;
    document.head.appendChild(style);

    const section = document.createElement('section');
    section.className = 'panel';
    section.id = 'nyx-infinity-creative-studio';
    section.innerHTML = `
      <div class="eyebrow">NYX GO · INFINITY CREATIVE UNIVERSE</div>
      <h2>Studio photo & vidéo — première version utilisable</h2>
      <p class="creative-muted">Importe une photo ou une vidéo, applique un rendu visuel et exporte le résultat. Les fichiers restent sur ton appareil : aucun média n'est envoyé au serveur dans cette version.</p>
      <div class="creative-row">
        <div class="creative-field">
          <label for="nyx-creative-file">Importer une photo ou une vidéo</label>
          <input id="nyx-creative-file" type="file" accept="image/*,video/*">
        </div>
        <div class="creative-field">
          <label for="nyx-creative-filter">Style visuel</label>
          <select id="nyx-creative-filter">
            <option value="natural">Naturel</option>
            <option value="cinema">Cinéma contrasté</option>
            <option value="mono">Noir & argent</option>
            <option value="warm">Chaleur dorée</option>
            <option value="vivid">Couleurs intenses</option>
            <option value="neon">Néon fantastique</option>
            <option value="dream">Rêve lumineux</option>
          </select>
        </div>
      </div>
      <label><input id="nyx-creative-mirror" type="checkbox" style="width:auto;margin-right:7px">Effet miroir horizontal</label>
      <video id="nyx-creative-source" controls playsinline hidden></video>
      <div class="creative-preview">
        <canvas id="nyx-creative-canvas" width="1280" height="720" aria-label="Aperçu du média avec effet"></canvas>
        <span id="nyx-creative-empty" class="creative-muted">Ton aperçu apparaîtra ici après importation.</span>
      </div>
      <div class="creative-actions">
        <button id="nyx-creative-export-photo" type="button" disabled>Exporter la photo PNG</button>
        <button id="nyx-creative-export-video" type="button" class="secondary" disabled>Exporter la vidéo filtrée</button>
        <button id="nyx-creative-clear" type="button" class="secondary" disabled>Effacer</button>
      </div>
      <p id="nyx-creative-status" class="notice" role="status">En attente d'un fichier. Les effets de cette version sont des filtres visuels locaux ; le tracking 3D/4D et la génération IA viendront dans des phases séparées.</p>
      <h3>Catalogue des grands programmes</h3>
      <p class="creative-muted">Les modules ci-dessous sont recensés dans le même studio. Leur présence au catalogue ne signifie pas qu'ils sont déjà opérationnels.</p>
      <div id="nyx-creative-catalogue" class="creative-grid"></div>
    `;
    footer.before(section);

    const byId = id => document.getElementById(id);
    const fileInput = byId('nyx-creative-file');
    const filterInput = byId('nyx-creative-filter');
    const mirrorInput = byId('nyx-creative-mirror');
    const sourceVideo = byId('nyx-creative-source');
    const canvas = byId('nyx-creative-canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    const empty = byId('nyx-creative-empty');
    const status = byId('nyx-creative-status');
    const exportPhoto = byId('nyx-creative-export-photo');
    const exportVideo = byId('nyx-creative-export-video');
    const clear = byId('nyx-creative-clear');
    let objectUrl = null;
    let image = null;
    let mediaKind = null;
    let raf = 0;
    let recorder = null;
    let recordingChunks = [];
    let exporting = false;
    let audioContext = null;
    let audioSourceNode = null;
    let audioDestination = null;

    const filters = {
      natural: 'none',
      cinema: 'contrast(1.18) saturate(0.88)',
      mono: 'grayscale(1) contrast(1.16)',
      warm: 'sepia(.22) saturate(1.22) brightness(1.04)',
      vivid: 'saturate(1.75) contrast(1.12)',
      neon: 'saturate(1.9) contrast(1.16) hue-rotate(285deg)',
      dream: 'brightness(1.12) saturate(1.2) contrast(.94)'
    };

    const dimensions = (w, h) => {
      const scale = Math.min(1, 1280 / Math.max(w, 1), 1280 / Math.max(h, 1));
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
    };

    const draw = source => {
      if (!source || !ctx) return;
      const w = source.videoWidth || source.naturalWidth || source.width;
      const h = source.videoHeight || source.naturalHeight || source.height;
      if (!w || !h) return;
      if (canvas.width === 1280 && canvas.height === 720 && (w !== 1280 || h !== 720)) dimensions(w, h);
      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.filter = filters[filterInput.value] || 'none';
      if (mirrorInput.checked) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      const scale = Math.min(canvas.width / w, canvas.height / h);
      const dw = w * scale, dh = h * scale;
      ctx.drawImage(source, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
      ctx.restore();
    };

    const stopLoop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const loop = () => {
      if (mediaKind === 'video' && !sourceVideo.paused && !sourceVideo.ended) {
        draw(sourceVideo);
        raf = requestAnimationFrame(loop);
      } else {
        stopLoop();
      }
    };
    const startLoop = () => {
      stopLoop();
      loop();
    };

    const downloadBlob = (blob, name) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    };

    const resetMedia = () => {
      stopLoop();
      image = null;
      mediaKind = null;
      sourceVideo.pause();
      sourceVideo.removeAttribute('src');
      sourceVideo.load();
      sourceVideo.hidden = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.hidden = true;
      empty.hidden = false;
      exportPhoto.disabled = true;
      exportVideo.disabled = true;
      clear.disabled = true;
      fileInput.value = '';
    };

    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        status.textContent = 'Format non pris en charge. Choisis une image ou une vidéo.';
        fileInput.value = '';
        return;
      }
      resetMedia();
      fileInput.value = '';
      objectUrl = URL.createObjectURL(file);
      canvas.hidden = false;
      empty.hidden = true;
      clear.disabled = false;
      if (file.type.startsWith('image/')) {
        mediaKind = 'image';
        image = new Image();
        image.onload = () => {
          dimensions(image.naturalWidth, image.naturalHeight);
          draw(image);
          exportPhoto.disabled = false;
          exportVideo.disabled = true;
          status.textContent = 'Photo chargée. Les filtres sont appliqués localement ; tu peux exporter le PNG.';
        };
        image.onerror = () => { status.textContent = 'Impossible de lire cette image.'; };
        image.src = objectUrl;
      } else {
        mediaKind = 'video';
        sourceVideo.src = objectUrl;
        sourceVideo.hidden = false;
        sourceVideo.muted = true;
        sourceVideo.onloadedmetadata = () => {
          dimensions(sourceVideo.videoWidth, sourceVideo.videoHeight);
          draw(sourceVideo);
          exportPhoto.disabled = true;
          exportVideo.disabled = !(canvas.captureStream && window.MediaRecorder);
          status.textContent = exportVideo.disabled
            ? 'Vidéo chargée. L’aperçu fonctionne ; cet appareil/navigateur ne prend pas en charge l’export vidéo filtrée.'
            : 'Vidéo chargée. Lance la lecture pour voir le filtre. Export WebM silencieux disponible sur cet appareil.';
        };
        sourceVideo.onerror = () => { status.textContent = 'Impossible de lire cette vidéo.'; };
        sourceVideo.addEventListener('play', startLoop);
        sourceVideo.addEventListener('pause', () => { draw(sourceVideo); stopLoop(); });
        sourceVideo.addEventListener('ended', () => { draw(sourceVideo); stopLoop(); });
      }
    });

    filterInput.addEventListener('change', () => {
      if (mediaKind === 'image' && image) draw(image);
      if (mediaKind === 'video') draw(sourceVideo);
    });
    mirrorInput.addEventListener('change', () => {
      if (mediaKind === 'image' && image) draw(image);
      if (mediaKind === 'video') draw(sourceVideo);
    });

    exportPhoto.addEventListener('click', () => {
      if (mediaKind !== 'image' || !image) return;
      canvas.toBlob(blob => {
        if (!blob) { status.textContent = 'La photo n’a pas pu être exportée.'; return; }
        downloadBlob(blob, 'nyx-photo-creative-' + Date.now() + '.png');
        status.textContent = 'Photo PNG exportée sur ton appareil.';
      }, 'image/png');
    });

    exportVideo.addEventListener('click', async () => {
      if (mediaKind !== 'video' || !sourceVideo.src || exporting) return;
      if (!canvas.captureStream || !window.MediaRecorder) {
        status.textContent = 'Export vidéo non pris en charge sur cet appareil.';
        return;
      }
      exporting = true;
      exportVideo.disabled = true;
      recordingChunks = [];
      const stream = canvas.captureStream(24);
      let audioIncluded = false;
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          if (!audioContext) audioContext = new AudioContextClass();
          if (!audioSourceNode) audioSourceNode = audioContext.createMediaElementSource(sourceVideo);
          audioDestination = audioContext.createMediaStreamDestination();
          audioSourceNode.connect(audioDestination);
          await audioContext.resume();
          const audioTrack = audioDestination.stream.getAudioTracks()[0];
          if (audioTrack) {
            stream.addTrack(audioTrack);
            audioIncluded = true;
          }
        }
      } catch (audioError) {
        audioIncluded = false;
      }
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      try {
        recorder = new MediaRecorder(stream, { mimeType: mime });
        recorder.ondataavailable = event => {
          if (event.data && event.data.size) recordingChunks.push(event.data);
        };
        recorder.onstop = () => {
          stream.getTracks().forEach(track => track.stop());
          if (audioDestination && audioSourceNode) {
            try { audioSourceNode.disconnect(audioDestination); } catch (_) {}
            audioDestination = null;
          }
          const blob = new Blob(recordingChunks, { type: mime });
          if (blob.size) {
            downloadBlob(blob, 'nyx-video-creative-' + Date.now() + '.webm');
            status.textContent = audioIncluded
              ? 'Vidéo filtrée exportée en WebM avec le son original.'
              : 'Vidéo filtrée exportée en WebM. Le navigateur n’a pas permis de récupérer la piste audio.';
          } else {
            status.textContent = 'Aucune image vidéo n’a été enregistrée.';
          }
          exporting = false;
          exportVideo.disabled = false;
        };
        sourceVideo.pause();
        sourceVideo.currentTime = 0;
        await new Promise(resolve => {
          if (sourceVideo.readyState >= 2) resolve();
          else sourceVideo.addEventListener('loadeddata', resolve, { once: true });
        });
        draw(sourceVideo);
        recorder.start();
        await sourceVideo.play();
        startLoop();
        sourceVideo.addEventListener('ended', () => {
          if (recorder && recorder.state !== 'inactive') recorder.stop();
        }, { once: true });
        status.textContent = audioIncluded
          ? 'Export vidéo en cours avec audio.'
          : 'Export vidéo en cours. Le navigateur ne fournit pas de piste audio exploitable.';
      } catch (error) {
        if (recorder && recorder.state !== 'inactive') recorder.stop();
        else {
          stream.getTracks().forEach(track => track.stop());
          exporting = false;
          exportVideo.disabled = false;
        }
        status.textContent = 'Export vidéo impossible : ' + (error.message || 'erreur du navigateur');
      }
    });

    clear.addEventListener('click', () => {
      resetMedia();
      status.textContent = 'Média retiré de l’aperçu local.';
    });

    const programs = [
      ['NYX AI DIRECTOR','Réalisation et préparation des plans vidéo.'],
      ['NYX VIDEO EDITOR','Montage, découpage, transitions et export.'],
      ['NYX GREEN SCREEN','Détourage et remplacement des arrière-plans.'],
      ['NYX CREATOR LAB','Création de filtres et effets personnalisés.'],
      ['NYX STORIES ALL + EXTREME','Caméra créative, filtres et effets en direct.'],
      ['NYX PHOTO STUDIO INFINITY','Retouche et création photographique.'],
      ['INFINITY AVATARS','Personnages humains et avatars 3D.'],
      ['INFINITY FACE FX','Transformations et suivi du visage.'],
      ['INFINITY BODY FX','Transformations corporelles et pose.'],
      ['INFINITY MOTION CAPTURE','Capture et animation des mouvements.'],
      ['INFINITY VIRTUAL ACTORS','Acteurs virtuels et interactions.'],
      ['INFINITY CINEMA','Scènes, séquences et films.'],
      ['INFINITY SPECIAL FX','Effets spéciaux et compositing.'],
      ['INFINITY VIDEO STUDIO','Production et montage vidéo.'],
      ['NYX CHARACTER CREATOR INFINITY','Création avancée de personnages.'],
      ['NYX PHOTO & VIDEO REALISM INFINITY','Rendu photo et vidéo réaliste.'],
      ['NYX FACE & VIDEO FX INFINITY','Effets visage et transformations vidéo.'],
      ['NYX DRONE STUDIO INFINITY','Drone réel et caméra drone virtuelle.'],
      ['NYX DRONE MAGIC CAMERA INFINITY','Mouvements de drone simulés sur photo/vidéo.']
    ];
    const catalogue = byId('nyx-creative-catalogue');
    programs.forEach(([name, description], index) => {
      const card = document.createElement('article');
      card.className = 'creative-card';
      const title = document.createElement('strong');
      title.textContent = String(index + 1).padStart(2, '0') + ' · ' + name;
      const detail = document.createElement('small');
      detail.textContent = description;
      const badge = document.createElement('span');
      badge.className = 'creative-badge' + (name === 'NYX PHOTO STUDIO INFINITY' || name === 'NYX VIDEO EDITOR' ? ' ready' : '');
      badge.textContent = name === 'NYX PHOTO STUDIO INFINITY' || name === 'NYX VIDEO EDITOR'
        ? 'Base locale photo/vidéo en cours'
        : 'À développer et tester';
      card.append(title, detail, badge);
      catalogue.appendChild(card);
    });

    window.addEventListener('pagehide', () => {
      stopLoop();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      if (audioContext && audioContext.state !== 'closed') audioContext.close().catch(() => {});
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
