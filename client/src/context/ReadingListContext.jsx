
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";

const STORAGE_KEY = "readingList";

const ReadingListContext = createContext(null);

function restoreReadingList() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (book) =>
        book &&
        typeof book === "object" &&
        (typeof book.id === "string" ||
          typeof book.id === "number")
    );
  } catch {
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case "ADD_BOOK": {
      const book = action.payload;

      if (
        !book ||
        (typeof book.id !== "string" &&
          typeof book.id !== "number")
      ) {
        return state;
      }

      const alreadyExists = state.some(
        (item) => String(item.id) === String(book.id)
      );

      if (alreadyExists) {
        return state;
      }

      return [...state, book];
    }

    case "REMOVE_BOOK":
      return state.filter(
        (book) => String(book.id) !== String(action.payload)
      );

    case "CLEAR_LIST":
      return [];

    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    restoreReadingList
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(readingList)
      );
    } catch {
      // In-memory functionality remains available
      // if browser storage is unavailable.
    }
  }, [readingList]);

  const value = useMemo(
    () => ({
      readingList,

      addBook: (book) =>
        dispatch({
          type: "ADD_BOOK",
          payload: book,
        }),

      removeBook: (bookId) =>
        dispatch({
          type: "REMOVE_BOOK",
          payload: bookId,
        }),

      clearReadingList: () =>
        dispatch({
          type: "CLEAR_LIST",
        }),
    }),
    [readingList]
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);

  if (!context) {
    throw new Error(
      "useReadingList must be used within a ReadingListProvider"
    );
  }

  return context;
}
