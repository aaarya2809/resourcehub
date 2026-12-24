import { noParameters, reportInput } from '../validators/dashboardValidators.js'
import { buildReport } from '../services/reportService.js'
import { reportCsv } from '../utils/reportCsv.js'
import * as dashboards from '../services/dashboardService.js'

export const dashboard = action => async (req, res) => {
  noParameters(req)
  const data = await dashboards[action](req.User.db, req.user, new Date())
  res.json({ success: true, data })
}

export const report = csv => async (req, res) => {
  const filters = reportInput(req, csv)
  const data = await buildReport(req.User.db, filters, csv, new Date())
  if (!csv) return res.json({ success: true, data })
  res.attachment(`resourcehub-bookings-${filters.from}-to-${filters.to}.csv`)
    .type('text/csv').send(reportCsv(data))
}
