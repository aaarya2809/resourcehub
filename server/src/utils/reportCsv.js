export function quote(value) {
  const text = String(value)
  const unsafe = /^[\s\p{Cc}\p{Cf}]*[=+\-@＝＋－＠]|^[\s\p{Cc}\p{Cf}]*[\t\r\n]/u.test(text)
  return '"' + (unsafe ? "'" : '') + text.replaceAll('"', '""') + '"'
}

export function reportCsv(items) {
  const header = ['Resource ID','Resource','Category','Total','Upcoming','Ongoing','Completed','Cancelled']
  const keys = ['_id','name','category','total','upcoming','ongoing','completed','cancelled']
  return [header, ...items.map(item => keys.map(key => item[key]))]
    .map(row => row.map(quote).join(',')).join('\r\n') + '\r\n'
}
