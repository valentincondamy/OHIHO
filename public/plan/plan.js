const roles = [...document.querySelectorAll('.role')]
const aggro = document.querySelector('#aggro')
function activate(role) {
  for (const button of roles) {
    button.setAttribute('aria-pressed', button === role)
    document.getElementById(button.getAttribute('aria-controls')).hidden = button !== role
  }
}
function followAnchor() {
  const role = roles.find(button => '#' + button.id === location.hash)
  if (role) {
    activate(role)
    document.querySelector('#classes').scrollIntoView()
  }
  if (location.hash === '#aggro') aggro.open = true
}
for (const role of roles) {
  role.onclick = () => {
    activate(role)
    history.replaceState(null, '', '#' + role.id)
  }
}
window.addEventListener('hashchange', followAnchor)
followAnchor()

const actions = [...aggro.querySelectorAll('button')]
const outcome = document.querySelector('#outcome')
const safe = outcome.textContent
for (const [index, action] of actions.entries()) {
  action.onclick = () => {
    for (const button of actions) button.setAttribute('aria-pressed', button === action)
    outcome.classList.toggle('risk', index === 1)
    outcome.textContent = index === 0 ? safe : 'L’Assassin attire le golem. Esquivez et attendez la prochaine provocation avant de lancer les grappins.'
  }
}
