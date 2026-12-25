import { Icon } from './Icon.jsx'
import { canShare, copy, share } from './share.js'

export default function LinkBox({ label, url, action, done, message }) {
  return (
    <div className="linkbox">
      <label>
        {label}
        <input readOnly value={url} onFocus={(e) => e.target.select()} />
      </label>
      <div className="row">
        <button type="button" className="primary" onClick={() => copy(url, done)}><Icon name="copy" size={19} />{action}</button>
        {canShare && <button type="button" className="secondary" onClick={() => share('Firlala', message, url)}><Icon name="share" size={19} />Share</button>}
      </div>
    </div>
  )
}
