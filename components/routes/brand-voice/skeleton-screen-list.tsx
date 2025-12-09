import style from "./styles/skeleton-screen-list.module.scss";

const SkeletonScreenList = () => {
  return (
    <div>
      <div className={style.skeletonScreenList}>
        <div className={style.skeletonScreenItems}> </div>
        <div className={style.skeletonScreenItems}> </div>
        <div className={style.skeletonScreenItems}> </div>
        <div className={style.skeletonScreenItems}> </div>
        <div className={style.skeletonScreenItems}> </div>
        <div className={style.skeletonScreenItems}> </div>
        <div className={style.skeletonScreenItems}> </div>
        <div className={style.skeletonScreenItems}> </div>
      </div>
    </div>
  );
};
export default SkeletonScreenList;
