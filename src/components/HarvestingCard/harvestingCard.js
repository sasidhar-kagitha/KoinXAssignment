import "./harvestingCard.css";

const HarvestingCard = ({ title, data,bgColor }) => {
  const formatCurrency = (amount) => {
    const isNegative = amount < 0;
    const absVal = Math.abs(amount);
    const formatted = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(absVal);
    const cleanFormatted = formatted.replace(/\s+/g, "");
    return isNegative ? `-${cleanFormatted}` : cleanFormatted;
  };


  const stcgNet = data.stcg.profits - data.stcg.losses;
  const ltcgNet = data.ltcg.profits - data.ltcg.losses;
  const totalNet = stcgNet + ltcgNet;

  return (
    <div className={`harvesting-card ${bgColor?'bgColor':''}`}>
      <h3>{title}</h3>

      <div className="header1">
        <span></span>
        <span>Short-term</span>
        <span>Long-term</span>
      </div>

      <div className="row">
        <span>Profits</span>
        <span>{formatCurrency(data.stcg.profits)}</span>
        <span>{formatCurrency(data.ltcg.profits)}</span>
      </div>

      <div className="row">
        <span>Losses</span>
        <span>{formatCurrency(data.stcg.losses)}</span>
        <span>{formatCurrency(data.ltcg.losses)}</span>
      </div>

      <div className="row">
        <span>Net Capital Gains</span>
        <span>{formatCurrency(stcgNet)}</span>
        <span>{formatCurrency(ltcgNet)}</span>
      </div>


      <div className="total">
        <span>
          {title === "After Harvesting"
            ? "Effective Capital Gains:"
            : "Realised Capital Gains:"}
        </span>

        <span>{formatCurrency(totalNet)}</span>
      </div>
    </div>
  );
};

export default HarvestingCard;