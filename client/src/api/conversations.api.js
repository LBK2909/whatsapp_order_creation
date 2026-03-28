import http from './http'

export const conversationsApi = {
  getConversation: (waId) => http.get(`/conversations/${waId}`),
  sendReply: (waId, text) => http.post(`/conversations/${waId}/reply`, { text })
}
