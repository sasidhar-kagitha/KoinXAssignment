import React, { useState } from 'react';
import './holdingsTable.css';

const HoldingsTable = ({ holdings, selectedIndices, onToggleSelect, onToggleSelectAll }) => {
    const [viewAll, setViewAll] = useState(false);
    const [sortKey, setSortKey] = useState(null);
    const [sortOrder, setSortOrder] = useState('asc'); // 'asc' or 'desc'

    const isAllSelected = holdings.length > 0 && selectedIndices.length === holdings.length;
    const isSomeSelected = selectedIndices.length > 0 && selectedIndices.length < holdings.length;

    const formatCurrency = (amount) => {
        const isNegative = amount < 0;
        const absVal = Math.abs(amount);
        const formatted = new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(absVal);

        const cleanFormatted = formatted.replace(/\s+/g, "");
        return isNegative ? `-${cleanFormatted}` : cleanFormatted;
    };

    const formatCoin = (amount, decimals = 4) => {
        if (amount === 0) return '0';
        // Avoid scientific notation for extremely small numbers
        if (Math.abs(amount) < 1e-6) {
            return amount.toFixed(8);
        }
        return Number(amount.toFixed(decimals)).toString();
    };

    const handleSort = (key) => {
        if (sortKey === key) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortOrder('asc');
        }
    };

    const getSortedHoldings = () => {
        if (!sortKey) return holdings;

        return [...holdings].sort((a, b) => {
            let valA, valB;

            switch (sortKey) {
                case 'asset':
                    valA = a.coinName.toLowerCase();
                    valB = b.coinName.toLowerCase();
                    break;
                case 'holdings':
                    valA = a.totalHolding;
                    valB = b.totalHolding;
                    break;
                case 'currentPrice':
                    valA = a.currentPrice;
                    valB = b.currentPrice;
                    break;
                case 'stcg':
                    valA = a.stcg.gain;
                    valB = b.stcg.gain;
                    break;
                case 'ltcg':
                    valA = a.ltcg.gain;
                    valB = b.ltcg.gain;
                    break;
                case 'sell':
                    const isCheckedA = selectedIndices.includes(holdings.indexOf(a));
                    const isCheckedB = selectedIndices.includes(holdings.indexOf(b));
                    valA = isCheckedA ? a.totalHolding : -1;
                    valB = isCheckedB ? b.totalHolding : -1;
                    break;
                default:
                    return 0;
            }

            if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
            if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    };

    const sortedHoldings = getSortedHoldings();
    const displayedHoldings = viewAll ? sortedHoldings : sortedHoldings.slice(0, 6);

    const renderSortIndicator = (key) => {
        if (sortKey === key) {
            return sortOrder === 'asc' ? ' ▲' : ' ▼';
        }
        return <span className="sort-indicator-inactive"> ⇅</span>;
    };

    return (
        <div className="holdings-card">
            <div className="holdings-card-header">
                <h2>Holdings</h2>
            </div>
            
            <div className="table-responsive">
                <table className="holdings-table">
                    <thead>
                        <tr>
                            <th className="col-asset">
                                <div className="checkbox-align">
                                    <label className="custom-checkbox-container">
                                        <input 
                                            type="checkbox" 
                                            checked={isAllSelected}
                                            ref={el => {
                                                if (el) el.indeterminate = isSomeSelected;
                                            }}
                                            onChange={(e) => onToggleSelectAll(e.target.checked)}
                                        />
                                        <span className="checkmark"></span>
                                    </label>
                                    <span className="header-text sortable" onClick={() => handleSort('asset')}>
                                        Asset{renderSortIndicator('asset')}
                                    </span>
                                </div>
                            </th>
                            <th className="col-holdings align-right sortable" onClick={() => handleSort('holdings')}>
                                <div className="header-text-stacked">Holdings{renderSortIndicator('holdings')}</div>
                                <div className="sub-header-text">Avg Buy Price</div>
                            </th>
                            <th className="col-value align-right sortable" onClick={() => handleSort('currentPrice')}>
                                Current Price{renderSortIndicator('currentPrice')}
                            </th>
                            <th className="col-stcg align-right sortable" onClick={() => handleSort('stcg')}>
                                Short-Term Gain{renderSortIndicator('stcg')}
                            </th>
                            <th className="col-ltcg align-right sortable" onClick={() => handleSort('ltcg')}>
                                Long-Term Gain{renderSortIndicator('ltcg')}
                            </th>
                            <th className="col-sell align-right sortable" onClick={() => handleSort('sell')}>
                                Amount to Sell{renderSortIndicator('sell')}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {displayedHoldings.map((item) => {
                            const originalIdx = holdings.indexOf(item);
                            const isChecked = selectedIndices.includes(originalIdx);
                            
                            const stcgGain = item.stcg.gain;
                            const stcgBalance = item.stcg.balance;
                            
                            const ltcgGain = item.ltcg.gain;
                            const ltcgBalance = item.ltcg.balance;

                            return (
                                <tr key={originalIdx} className={isChecked ? 'selected-row' : ''}>
                                    <td className="col-asset">
                                        <div className="checkbox-align">
                                            <label className="custom-checkbox-container">
                                                <input 
                                                    type="checkbox" 
                                                    checked={isChecked}
                                                    onChange={() => onToggleSelect(originalIdx)}
                                                />
                                                <span className="checkmark"></span>
                                            </label>
                                            <div className="asset-info">
                                                <img 
                                                    src={item.logo} 
                                                    alt={item.coin} 
                                                    className="coin-logo"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = 'https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg';
                                                    }}
                                                />
                                                <div className="coin-meta">
                                                    <div className="coin-name">{item.coinName}</div>
                                                    <div className="coin-symbol">{item.coin}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="col-holdings align-right">
                                        <div className="bold-text" title={`${item.totalHolding} ${item.coin}`}>
                                            {formatCoin(item.totalHolding, 5)} {item.coin}
                                        </div>
                                        <div className="sub-text" title={`₹${item.averageBuyPrice}`}>
                                            Avg: {formatCurrency(item.averageBuyPrice)}
                                        </div>
                                    </td>
                                    <td className="col-value align-right bold-text" title={`₹${item.currentPrice}`}>
                                        {formatCurrency(item.currentPrice)}
                                    </td>
                                    <td className="col-stcg align-right">
                                        <div className={`gain-loss ${stcgGain > 0 ? 'positive' : stcgGain < 0 ? 'negative' : 'neutral'}`} title={`₹${stcgGain}`}>
                                            {stcgGain > 0 ? '+' : ''}{formatCurrency(stcgGain)}
                                        </div>
                                        <div className="sub-text" title={`${stcgBalance} ${item.coin}`}>
                                            {formatCoin(stcgBalance, 4)} {item.coin}
                                        </div>
                                    </td>
                                    <td className="col-ltcg align-right">
                                        <div className={`gain-loss ${ltcgGain > 0 ? 'positive' : ltcgGain < 0 ? 'negative' : 'neutral'}`} title={`₹${ltcgGain}`}>
                                            {ltcgGain > 0 ? '+' : ''}{formatCurrency(ltcgGain)}
                                        </div>
                                        <div className="sub-text" title={`${ltcgBalance} ${item.coin}`}>
                                            {formatCoin(ltcgBalance, 4)} {item.coin}
                                        </div>
                                    </td>
                                    <td className="col-sell align-right amount-sell bold-text" title={isChecked ? `${item.totalHolding} ${item.coin}` : ''}>
                                        {isChecked ? `${formatCoin(item.totalHolding, 5)} ${item.coin}` : '-'}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {holdings.length > 6 && (
                <div className="view-all-container">
                    <button className="view-all-btn" onClick={() => setViewAll(!viewAll)}>
                        {viewAll ? 'View less' : 'View all'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default HoldingsTable;
