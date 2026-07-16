import { get, post } from '@/utils/request'

// 认证
export const login = (data) => post('/auth/login', data)

// 外访工单
export const myVisitTickets = () => get('/visits/tickets/my')
export const visitsByCase = (caseId) => get('/visits/by-case', { caseId })
export const reportVisit = (data) => post('/visits/reports', data)

// 案件与债务人
export const getCase = (id) => get(`/cases/${id}`)
export const getCustomer = (id) => get(`/customers/${id}`)
