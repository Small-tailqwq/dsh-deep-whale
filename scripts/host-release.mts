export function hostRelease(version: string) {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-(alpha|rc)\.([1-9]\d*)$/.exec(version)
  if (!match) throw new Error('Expected a DSH alpha or RC version, got ' + version)
  const [, major, minor, patch, channel, serial] = match
  const stable = [major, minor, patch].join('.')
  const next = [major, minor, Number(patch) + 1].join('.')
  const prefix = stable + '-' + channel + '.'
  return {
    version,
    tag: 'dsh-v' + version,
    range: '>=' + version + ' <' + next + '-0',
    compatibility: channel === 'rc' ? stable + 'rc' + serial : undefined,
    admitted: [version, prefix + (Number(serial) + 1), stable, ...(channel === 'alpha' ? [stable + '-rc.1'] : [])],
    refused: [prefix + (Number(serial) - 1), ...(channel === 'rc' ? [stable + '-alpha.1'] : []), next + '-alpha.1', next],
  }
}

/** Whether a skin's peer range starts at or before a verified prerelease and ends with the same patch. */
export function coversHost(range: string, version: string) {
  const floor = hostRelease(range.split(' ')[0].replace(/^>=/, ''))
  const host = hostRelease(version)
  const order = (value: string) => {
    const [, channel, serial] = /-(alpha|rc)\.(\d+)$/.exec(value)!
    return (channel === 'rc' ? 1e6 : 0) + Number(serial)
  }
  return floor.range === range && range.split(' ')[1] === host.range.split(' ')[1]
    && floor.version.split('-')[0] === version.split('-')[0] && order(floor.version) <= order(version)
}
