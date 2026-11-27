export function slugifySettingBackground(value = '') {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function settingBackgroundAssetKey(settingLabel = '') {
  const slug = slugifySettingBackground(settingLabel)
  return slug ? `setting_${slug.replaceAll('-', '_')}` : ''
}
