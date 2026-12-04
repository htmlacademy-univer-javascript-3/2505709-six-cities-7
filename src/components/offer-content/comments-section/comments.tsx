import { useAppSelector } from '../../../store/store-hooks';
import { getComments, getCommentsStatus } from '../../../store/comments/comments-selectors';
import Spinner from '../../spinner/spinner';
import { RequestStatus } from '../../../const';

const MAX_VISIBLE_COMMENTS = 10;
const REVIEW_DATE_FORMAT = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });


function Comments() {

  const comments = useAppSelector(getComments);
  const commentsStatus = useAppSelector(getCommentsStatus);


  if (commentsStatus === RequestStatus.Idle || commentsStatus === RequestStatus.Loading) {
    return <Spinner />;
  }

  if (commentsStatus === RequestStatus.Error || comments.length === 0) {
    return null;
  }
  return (
    <>
      <h2 className="reviews__title">Reviews &middot; <span className="reviews__amount">{comments.length}</span></h2>
      <ul className="reviews__list">
        {[...comments].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, MAX_VISIBLE_COMMENTS).map((comment) => (
          <li key={comment.id} className="reviews__item">
            <div className="reviews__user user">
              <div className="reviews__avatar-wrapper user__avatar-wrapper">
                <img className="reviews__avatar user__avatar" src={comment.user.avatarUrl} width="54" height="54" alt="Reviews avatar" />
              </div>
              <span className="reviews__user-name">
                {comment.user.name}
              </span>
              {comment.user.isPro && (
                <span className="offer__user-status">
                  Pro
                </span>
              )}
            </div>
            <div className="reviews__info">
              <div className="reviews__rating rating">
                <div className="reviews__stars rating__stars">
                  <span style={{ width: `${comment.rating * 20}%` }}></span>
                  <span className="visually-hidden">{comment.rating}</span>
                </div>
              </div>
              <p className="reviews__text">
                {comment.comment}
              </p>
              <time className="reviews__time" dateTime={comment.date}>
                {Number.isNaN(Date.parse(comment.date)) ? comment.date : REVIEW_DATE_FORMAT.format(new Date(comment.date))}
              </time>
            </div>
          </li>
        ))}

      </ul>
    </>
  );
}

export default Comments;
