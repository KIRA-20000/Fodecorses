import { getAllTags, createTag, updateTag, deleteTag } from '../services/tagService.js';

export async function listTags(_req, res) {
  const tags = await getAllTags();
  res.json({ success: true, data: tags });
}

export async function addTag(req, res) {
  const tag = await createTag(req.body.name);
  res.status(201).json({ success: true, message: 'Tag created.', data: tag });
}

export async function editTag(req, res) {
  const tag = await updateTag(req.params.id, req.body.name);
  res.json({ success: true, message: 'Tag updated.', data: tag });
}

export async function removeTag(req, res) {
  await deleteTag(req.params.id);
  res.json({ success: true, message: 'Tag deleted.' });
}
