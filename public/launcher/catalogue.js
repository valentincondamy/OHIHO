const games = document.querySelector('#jeux')
const software = document.querySelector('#logiciels')
const help = document.querySelector('#aide')
const viewer = document.querySelector('#viewer')
const thumbnails = [...document.querySelectorAll('.gallery button')]
let current = 0

function renderSection() {
  const hash = location.hash
  if (hash === '#aide' || hash === '#faq') {
    if (!help.open) help.showModal()
    return
  }
  if (help.open) help.close()
  games.hidden = hash === '#logiciels'
  software.hidden = !games.hidden
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === (games.hidden ? '#logiciels' : '#jeux')) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
}

function showImage(index) {
  current = (index + thumbnails.length) % thumbnails.length
  const source = thumbnails[current]
  const label = source.lastElementChild.lastChild.textContent
  const type = source.querySelector('small').textContent
  const media = source.firstElementChild.cloneNode(true)
  media.setAttribute('role', 'img')
  media.removeAttribute('aria-hidden')
  media.setAttribute('aria-label', label)
  document.querySelector('#media').replaceChildren(media)
  document.querySelector('#legende').textContent = label
  viewer.querySelector('.controls span').textContent = type + '  ·  ' + (current + 1) + ' / ' + thumbnails.length
  if (!viewer.open) viewer.showModal()
}
thumbnails.forEach((button, index) => button.addEventListener('click', () => showImage(index)))
viewer.querySelectorAll('.controls button').forEach((button, i) => {
  button.onclick = () => showImage(current + (i ? 1 : -1))
})
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showImage(current - 1)
  if (event.key === 'ArrowRight') showImage(current + 1)
})
for (const modal of [help, viewer]) {
  modal.querySelector('.close').onclick = () => modal.close()
  modal.addEventListener('click', event => {
    const rect = modal.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close()
  })
}
help.addEventListener('close', () => {
  if (['#aide', '#faq'].includes(location.hash)) {
    history.replaceState(null, '', games.hidden ? '#logiciels' : '#jeux')
  }
})
window.addEventListener('hashchange', renderSection)
renderSection()
