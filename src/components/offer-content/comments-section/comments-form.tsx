import { FormEvent, ChangeEvent, useState, useRef, Fragment } from 'react';
import { TCommentFormData } from '../../../types/comments';
import { useAppDispatch, useAppSelector } from '../../../store/store-hooks';
import { sendComment } from '../../../store/api-actions';
import { getOfferDetailsId } from '../../../store/offer-details/offer-details.selectors';

const MIN_COMMENT_LENGTH = 50;
const MAX_COMMENT_LENGTH = 300;
const INITIAL_FORM_DATA = { comment: '', rating: 0 };
const RATING_OPTIONS = [
  { value: 5, title: 'perfect' },
  { value: 4, title: 'good' },
  { value: 3, title: 'not bad' },
  { value: 2, title: 'badly' },
  { value: 1, title: 'terribly' },
];

function CommentsForm() {

  const offerId = useAppSelector(getOfferDetailsId);
  const [formData, setFormData] = useState<TCommentFormData>(INITIAL_FORM_DATA);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);

  const handleRatingChange = (evt: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      rating: +evt.target.value,
    });
  };

  const handleReviewChange = (evt: ChangeEvent<HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      comment: evt.target.value,
    });
  };

  const dispatch = useAppDispatch();
  const isFormValid =
    formData.comment.length >= MIN_COMMENT_LENGTH &&
    formData.comment.length <= MAX_COMMENT_LENGTH &&
    formData.rating >= 1 &&
    formData.rating <= 5;

  const handleSubmit = async (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault();
    if (!offerId || !isFormValid || submissionInProgress.current) {
      return;
    }

    submissionInProgress.current = true;
    setIsSubmitting(true);
    try {
      const result = await dispatch(sendComment({ id: offerId, ...formData }));
      if (sendComment.fulfilled.match(result)) {
        setFormData(INITIAL_FORM_DATA);
      }
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <form
      className="reviews__form form"
      action="#"
      method="post"
      onSubmit={(evt) => {
        void handleSubmit(evt);
      }}
    >
      <label className="reviews__label form__label" htmlFor="review">
        Your review
      </label>


      <div className="reviews__rating-form form__rating">
        {RATING_OPTIONS.map(({ value, title }) => {
          const id = `${value}-stars`;

          return (
            <Fragment key={value}>
              <input
                className="form__rating-input visually-hidden"
                name="rating"
                value={value}
                id={id}
                type="radio"
                checked={formData.rating === value}
                onChange={handleRatingChange}
                disabled={isSubmitting}
              />

              <label
                htmlFor={id}
                className="reviews__rating-label form__rating-label"
                title={title}
              >
                <svg className="form__star-image" width="37" height="33">
                  <use xlinkHref="#icon-star"></use>
                </svg>
              </label>
            </Fragment>
          );
        })}
      </div>

      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={formData.comment}
        onChange={handleReviewChange}
        disabled={isSubmitting}
      />

      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set{' '}
          <span className="reviews__star">rating</span> and describe your stay
          with at least{' '}
          <b className="reviews__text-amount">{MIN_COMMENT_LENGTH} characters</b>.
        </p>

        <button
          className="reviews__submit form__submit button"
          type="submit"
          disabled={!offerId || !isFormValid || isSubmitting}
        >
          Submit
        </button>
      </div>
    </form>
  );
}

export default CommentsForm;
