// Placeholder card with a soft shimmer, shown while products load
function SkeletonCard() {
  return (
    <div className="product-card skeleton" aria-hidden="true">
      <div className="pc-media shimmer" />
      <div className="pc-body">
        <div className="sk-line shimmer" />
        <div className="sk-line short shimmer" />
        <div className="sk-line medium shimmer" />
      </div>
    </div>
  );
}

export default SkeletonCard;
