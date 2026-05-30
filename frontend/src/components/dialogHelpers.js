export function openSuccess(setTitle, setMessage, setTone, setOpen, message) {
  setTitle('Sucesso');
  setMessage(message);
  setTone('neutral');
  setOpen(true);
}

export function openError(setTitle, setMessage, setTone, setOpen, message) {
  setTitle('Erro');
  setMessage(message);
  setTone('danger');
  setOpen(true);
}
