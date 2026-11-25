import Tag from '../models/Tag.js';
import Problem from '../models/Problem.js';

export async function getAllTags() {
  return Tag.find().sort({ name: 1 });
}

export async function createTag(name) {
  if (!name || !name.trim()) {
    const error = new Error('Tag name is required.');
    error.statusCode = 400;
    throw error;
  }
  return Tag.create({ name: name.trim() });
}

export async function updateTag(id, name) {
  const tag = await Tag.findByIdAndUpdate(id, { name }, {
    new: true,
    runValidators: true
  });
  if (!tag) {
    const error = new Error('Tag not found.');
    error.statusCode = 404;
    throw error;
  }
  return tag;
}

export async function deleteTag(id) {
  const tag = await Tag.findByIdAndDelete(id);
  if (!tag) {
    const error = new Error('Tag not found.');
    error.statusCode = 404;
    throw error;
  }
  await Problem.updateMany({ tags: id }, { $pull: { tags: id } });
  return tag;
}
