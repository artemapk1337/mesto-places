/*
  Файл index.js является точкой входа в наше приложение
  и только он должен содержать логику инициализации нашего приложения
  используя при этом импорты из других файлов

  Из index.js не допускается что то экспортировать
*/

import {
  createCardElement,
  deleteCard,
  setLikeState,
} from "./components/card.js";
import {
  openModalWindow,
  closeModalWindow,
  setCloseModalWindowEventListeners,
} from "./components/modal.js";
import { enableValidation, clearValidation } from "./components/validation.js";
import {
  getUserInfo,
  getCardList,
  setUserInfo,
  setUserAvatar,
  addCard,
  deleteCard as deleteCardApi,
  changeLikeCardStatus,
} from "./components/api.js";

// DOM узлы
const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(
  ".popup__input_type_description",
);

const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");

const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");

const openProfileFormButton = document.querySelector(".profile__edit-button");
const openCardFormButton = document.querySelector(".profile__add-button");

const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const avatarFormModalWindow = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input");

const logoElement = document.querySelector(".header__logo");

const infoModalWindow = document.querySelector(".popup_type_info");
const infoModalTitle = infoModalWindow.querySelector(".popup__title");
const infoModalList = infoModalWindow.querySelector(".popup__info");
const infoModalText = infoModalWindow.querySelector(".popup__text");
const infoModalUsers = infoModalWindow.querySelector(".popup__list");

const infoDefinitionTemplate = document.getElementById(
  "popup-info-definition-template",
);
const infoUserTemplate = document.getElementById(
  "popup-info-user-preview-template",
);

const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

// Текущий пользователь
let currentUser = null;
let deleteCardElement = null;

const removeCardModalWindow = document.querySelector(".popup_type_remove-card");
const removeCardForm = removeCardModalWindow.querySelector(".popup__form");

const formatDate = (date) =>
  date.toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const isOwnerCard = (cardData) =>
  Boolean(
    currentUser && cardData.owner && cardData.owner._id === currentUser._id,
  );

const isCardLiked = (cardData) =>
  Boolean(
    currentUser &&
    Array.isArray(cardData.likes) &&
    cardData.likes.some((user) => user._id === currentUser._id),
  );

const handlePreviewPicture = ({ name, link }) => {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imageModalWindow);
};

const handleLikeClick = (cardElement, isLiked) => {
  const cardId = cardElement.dataset.id;

  const button = cardElement.querySelector(".card__like-button");
  if (button.disabled) return;
  button.disabled = true;
  changeLikeCardStatus(cardId, isLiked)
    .then((card) =>
      setLikeState(cardElement, isCardLiked(card), card.likes.length),
    )
    .catch(reportError)
    .finally(() => {
      button.disabled = false;
    });
};

const handleDeleteCard = (cardElement) => {
  deleteCardElement = cardElement;
  openModalWindow(removeCardModalWindow);
};

const handleRemoveCardSubmit = (evt) => {
  evt.preventDefault();

  const target = deleteCardElement;
  submitForm(
    removeCardForm,
    "Удаление…",
    () => deleteCardApi(target.dataset.id),
    () => deleteCard(target),
  );
};

const createInfoString = (term, description) => {
  const template = infoDefinitionTemplate.content
    .querySelector(".popup__info-item")
    .cloneNode(true);

  template.querySelector(".popup__info-term").textContent = term;
  template.querySelector(".popup__info-description").textContent = description;

  return template;
};

const createUserBadge = (userName) => {
  const template = infoUserTemplate.content
    .querySelector(".popup__list-item_type_badge")
    .cloneNode(true);

  template.textContent = userName;

  return template;
};

const handleInfoClick = (cardId) => {
  getCardList()
    .then((cards) => {
      const cardData = cards.find((card) => card._id === cardId);

      if (!cardData) return;

      infoModalTitle.textContent = cardData.name;
      infoModalList.replaceChildren(
        createInfoString("Автор:", cardData.owner.name),
        createInfoString(
          "Дата создания:",
          formatDate(new Date(cardData.createdAt)),
        ),
        createInfoString("Лайков:", String(cardData.likes.length)),
      );
      infoModalText.textContent = "Понравилось:";

      const userElements = cardData.likes.map((user) =>
        createUserBadge(user.name),
      );
      infoModalUsers.replaceChildren(...userElements);

      openModalWindow(infoModalWindow);
    })
    .catch(reportError);
};

const handleLogoClick = () => {
  getCardList()
    .then((cards) => {
      const sortedCards = [...cards].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
      );
      const usersMap = new Map();

      cards.forEach((card) => {
        const owner = card.owner;
        if (!owner) return;
        if (!usersMap.has(owner._id)) {
          usersMap.set(owner._id, { name: owner.name, count: 0 });
        }
        usersMap.get(owner._id).count += 1;
      });

      const users = Array.from(usersMap.values());
      const maxCards = users.reduce(
        (max, user) => Math.max(max, user.count),
        0,
      );

      infoModalTitle.textContent = "Статистика пользователей";
      infoModalList.replaceChildren(
        createInfoString(
          "Первая создана:",
          sortedCards.length
            ? formatDate(new Date(sortedCards[0].createdAt))
            : "—",
        ),
        createInfoString(
          "Последняя создана:",
          sortedCards.length
            ? formatDate(
                new Date(sortedCards[sortedCards.length - 1].createdAt),
              )
            : "—",
        ),
        createInfoString("Всего пользователей:", String(users.length)),
        createInfoString("Максимум карточек от одного:", String(maxCards)),
      );
      infoModalText.textContent = "Все пользователи";
      infoModalUsers.replaceChildren(
        ...users.map((user) => createUserBadge(user.name)),
      );

      openModalWindow(infoModalWindow);
    })
    .catch(reportError);
};

const statusBox = document.querySelector(".request-status");
const retry = document.querySelector(".retry");
function reportError(error) {
  statusBox.textContent = error.message.includes("VITE_MESTO_TOKEN")
    ? "Укажите учебный токен VITE_MESTO_TOKEN в .env.local и перезапустите Vite."
    : "Не удалось выполнить запрос. Проверьте подключение и повторите попытку.";
  statusBox.hidden = false;
  console.error(error);
}

async function submitForm(form, label, request, apply) {
  const popup = form.closest(".popup");
  const button = form.querySelector(".popup__button");
  if (button.disabled || form.dataset.busy) return;
  const original = button.textContent;
  form.dataset.busy = "true";
  button.disabled = true;
  button.textContent = label;
  const session = popup.dataset.session;
  statusBox.hidden = true;
  try {
    const result = await request();
    apply(result);
    if (session === popup.dataset.session) closeModalWindow(popup);
  } catch (error) {
    reportError(error);
  } finally {
    button.textContent = original;
    delete form.dataset.busy;
    button.disabled = button.classList.contains(
      validationSettings.inactiveButtonClass,
    );
  }
}

const handleProfileFormSubmit = (evt) => {
  evt.preventDefault();
  submitForm(
    profileForm,
    "Сохранение…",
    () =>
      setUserInfo({
        name: profileTitleInput.value.trim(),
        about: profileDescriptionInput.value.trim(),
      }),
    (user) => {
      profileTitle.textContent = user.name;
      profileDescription.textContent = user.about;
    },
  );
};

const handleAvatarFromSubmit = (evt) => {
  evt.preventDefault();
  submitForm(
    avatarForm,
    "Сохранение…",
    () => setUserAvatar({ avatar: avatarInput.value.trim() }),
    (user) => {
      profileAvatar.style.backgroundImage =
        "url(" + JSON.stringify(user.avatar) + ")";
    },
  );
};

const handleCardFormSubmit = (evt) => {
  evt.preventDefault();
  submitForm(
    cardForm,
    "Создание…",
    () =>
      addCard({
        name: cardNameInput.value.trim(),
        link: cardLinkInput.value.trim(),
      }),
    (card) => placesWrap.prepend(renderCard(card)),
  );
};

function renderCard(cardData) {
  return createCardElement(cardData, {
    onPreviewPicture: handlePreviewPicture,
    onLikeIcon: handleLikeClick,
    onDeleteCard: handleDeleteCard,
    onInfoClick: handleInfoClick,
    isOwner: isOwnerCard(cardData),
    isLiked: isCardLiked(cardData),
  });
}

// EventListeners
profileForm.addEventListener("submit", handleProfileFormSubmit);
cardForm.addEventListener("submit", handleCardFormSubmit);
avatarForm.addEventListener("submit", handleAvatarFromSubmit);
removeCardForm.addEventListener("submit", handleRemoveCardSubmit);

openProfileFormButton.addEventListener("click", () => {
  profileTitleInput.value = profileTitle.textContent;
  profileDescriptionInput.value = profileDescription.textContent;
  clearValidation(profileForm, validationSettings);
  openModalWindow(profileFormModalWindow);
});

profileAvatar.addEventListener("click", () => {
  avatarForm.reset();
  clearValidation(avatarForm, validationSettings);
  openModalWindow(avatarFormModalWindow);
});

openCardFormButton.addEventListener("click", () => {
  cardForm.reset();
  clearValidation(cardForm, validationSettings);
  openModalWindow(cardFormModalWindow);
});

if (logoElement) {
  logoElement.addEventListener("click", handleLogoClick);
}

// отображение карточек и профиля с сервера
function loadPage() {
  retry.hidden = true;
  statusBox.hidden = true;
  Promise.all([getCardList(), getUserInfo()])
    .then(([cards, user]) => {
      currentUser = user;
      profileTitle.textContent = user.name;
      profileDescription.textContent = user.about;
      profileAvatar.style.backgroundImage =
        "url(" + JSON.stringify(user.avatar) + ")";
      placesWrap.replaceChildren(...cards.map(renderCard));
    })
    .catch((error) => {
      reportError(error);
      retry.hidden = false;
    });
}
retry.addEventListener("click", loadPage);
loadPage();

// настраиваем обработчики закрытия попапов
const allPopups = document.querySelectorAll(".popup");
allPopups.forEach((popup) => {
  setCloseModalWindowEventListeners(popup);
});

enableValidation(validationSettings);
