type TickerItem = {
  _key?: string
  symbol?: string
  price?: string
}

const sampleTickerItems: TickerItem[] = [
  {symbol: 'ORCL', price: '121.57'},
  {symbol: 'NVDA', price: '128.04'},
  {symbol: 'AAPL', price: '198.32'},
  {symbol: 'MSFT', price: '415.12'},
  {symbol: 'GOOGL', price: '175.40'},
  {symbol: 'META', price: '585.22'},
  {symbol: 'AMZN', price: '178.90'},
  {symbol: 'TSLA', price: '248.50'},
]

function TickerValue({item}: {item: TickerItem}) {
  return (
    <span className="finance-ticker-item">
      <strong>{item.symbol}</strong>
      <span>{item.price}</span>
    </span>
  )
}

export function FinanceTicker({items, enabled}: {items?: TickerItem[]; enabled?: boolean}) {
  const configuredItems = items?.filter((item) => item.symbol && item.price) || []
  const isSampleData = configuredItems.length === 0
  const tickerItems = isSampleData ? sampleTickerItems : configuredItems
  const repeatedItems = Array.from(
    {length: Math.max(8, tickerItems.length)},
    (_, index) => tickerItems[index % tickerItems.length],
  )

  if (enabled === false) return null

  return (
    <section className="finance-ticker" aria-label={isSampleData ? 'Urgent, à la une des infos. Valeurs financières d’exemple, non actualisées en direct.' : 'Urgent, à la une des infos. Valeurs financières saisies par un éditeur, non actualisées en direct.'}>
      <p className="finance-ticker-label">
        <strong>Urgent</strong>
        <span>À la une des infos</span>
        {isSampleData && <span className="finance-ticker-sample">Valeurs d’exemple</span>}
      </p>
      <div className="finance-ticker-viewport">
        <div className="finance-ticker-track">
          {[false, true].map((duplicate) => (
            <div className="finance-ticker-group" aria-hidden={duplicate || undefined} key={String(duplicate)}>
              {repeatedItems.map((item, index) => (
                <TickerValue item={item} key={`${item._key || item.symbol}-${index}`} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}