import api from './api'

const write = (path, body) => api.post('/auth/' + path, body, {
  headers: { 'X-ResourceHub-Request': '1' }
})
export const restore = async () => (await api.get('/auth/me')).data.data
export const signIn = async body => (await write('login', body)).data.data
export const register = body => write('register', body)
export const signOut = () => write('logout', {})
