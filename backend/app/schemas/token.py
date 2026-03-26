from pydantic import BaseModel, computed_field

from app.utils.nlp_labels import dep_description, pos_description, tag_description


class TokenResponse(BaseModel):
    id: int
    sentence_id: int
    index: int
    text: str
    lemma: str
    pos: str
    tag: str
    dep: str
    head_index: int
    is_stop: bool
    is_punct: bool
    ent_type: str

    model_config = {"from_attributes": True}

    @computed_field  # type: ignore[misc]
    @property
    def pos_full(self) -> str:
        """Full English description of the Universal Dependencies coarse POS tag."""
        return pos_description(self.pos)

    @computed_field  # type: ignore[misc]
    @property
    def tag_full(self) -> str:
        """Full English description of the Penn Treebank fine-grained POS tag."""
        return tag_description(self.tag)

    @computed_field  # type: ignore[misc]
    @property
    def dep_full(self) -> str:
        """Full English description of the dependency relation."""
        return dep_description(self.dep)
