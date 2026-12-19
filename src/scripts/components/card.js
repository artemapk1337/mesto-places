export const deleteCard = (cardElement) => {
  cardElement.remove();
};

export const setLikeState = (cardElement, isLiked, likeCount) => {
  const likeButton = cardElement.querySelector(".card__like-button");
  const countElement = cardElement.querySelector(".card__like-count");

  likeButton.classList.toggle("card__like-button_is-active", isLiked);

  if (countElement) {
    countElement.textContent = likeCount;
  }
};

const getTemplate = () => {
  return document
    .getElementById("card-template")
    .content.querySelector(".card")
    .cloneNode(true);
};

export const createCardElement = (
  data,
  {
    onPreviewPicture,
    onLikeIcon,
    onDeleteCard,
    onInfoClick,
    isOwner = false,
    isLiked = false,
  },
) => {
  const cardElement = getTemplate();
  const likeButton = cardElement.querySelector(".card__like-button");
  const deleteButton = cardElement.querySelector(
    ".card__control-button_type_delete",
  );
  const infoButton = cardElement.querySelector(
    ".card__control-button_type_info",
  );
  const cardImage = cardElement.querySelector(".card__image");
  const likeCount = cardElement.querySelector(".card__like-count");

  cardElement.dataset.id = data._id || "";
  cardImage.src = data.link;
  cardImage.alt = data.name;
  cardElement.querySelector(".card__title").textContent = data.name;

  if (likeCount) {
    likeCount.textContent = data.likes ? data.likes.length : 0;
  }

  if (!isOwner && deleteButton) {
    deleteButton.remove();
  }

  if (isLiked) {
    likeButton.classList.add("card__like-button_is-active");
  }

  if (onLikeIcon) {
    likeButton.addEventListener("click", () =>
      onLikeIcon(
        cardElement,
        likeButton.classList.contains("card__like-button_is-active"),
      ),
    );
  }

  if (isOwner && onDeleteCard && deleteButton) {
    deleteButton.addEventListener("click", () => onDeleteCard(cardElement));
  }

  if (onInfoClick && infoButton) {
    infoButton.addEventListener("click", () => onInfoClick(data._id));
  }

  if (onPreviewPicture) {
    cardImage.addEventListener("click", () =>
      onPreviewPicture({ name: data.name, link: data.link }),
    );
  }

  return cardElement;
};
