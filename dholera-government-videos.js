(() => {
  'use strict';

  const dialog = document.querySelector('#dholera-video-dialog');
  const title = dialog.querySelector('h2');
  const player = dialog.querySelector('.dholera-video-player');
  const externalLink = dialog.querySelector('a');
  let opener;

  function openVideo(videoTitle, id, button) {
    const iframe = document.createElement('iframe');
    iframe.title = videoTitle;
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    title.textContent = videoTitle;
    externalLink.href = `https://youtu.be/${id}`;
    player.replaceChildren(iframe);
    opener = button;
    dialog.showModal();
  }

  for (const button of document.querySelectorAll('#dholera-government-videos [data-youtube-id]')) {
    const { youtubeId } = button.dataset;
    if (!/^[A-Za-z0-9_-]{11}$/.test(youtubeId)) continue;
    const videoTitle = button.closest('article').querySelector('h3').textContent;
    button.disabled = false;
    button.addEventListener('click', () => openVideo(videoTitle, youtubeId, button));
    if (!('IntersectionObserver' in window)) continue;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const image = new Image();
      image.referrerPolicy = 'no-referrer';
      image.fetchPriority = 'low';
      image.src = `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`;
      try {
        await image.decode();
        button.querySelector('img').src = image.src;
        button.querySelector('.dholera-video-illustration').hidden = true;
      } catch {
        // The local illustrative thumbnail is already visible.
      }
    });
    observer.observe(button);
  }

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    player.replaceChildren();
    opener?.focus();
    opener = undefined;
  });
})();
