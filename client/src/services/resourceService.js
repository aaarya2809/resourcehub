import api from './api'

export const categories = ['Meeting Room', 'Lab Equipment', 'Workspace']
const config = { headers: { 'X-ResourceHub-Request': '1' } }
const unwrap = response => response.data.data
export const listResources = async (params, signal) => unwrap(await api.get('/resources', { params, signal }))
export const getResource = async (id, signal) => unwrap(await api.get('/resources/'+id, { signal }))
export const saveResource = async (id, body) => unwrap(await (id
  ? api.patch('/resources/'+id, body, config)
  : api.post('/resources', body, config)))
export const setStatus = async (id, isActive) => unwrap(await api.patch('/resources/'+id+'/status', { isActive }, config))
