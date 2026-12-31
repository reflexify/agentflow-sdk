# Links between records in a draft

What Pack does with the views, metrics, tiles and triggers over a relationship's links.

## What comes along

A step, a tile, a trigger or a Start step that names a relationship brings it into the
package. Of the views and metrics of its links, only those come along that something packed names, such as a List tile
its view, or that are named as roots. The report's warning `member_not_packed` on the relationship names up to five of the others and counts the rest. The
Pack page cannot pick a view or a metric: use it in a dashboard that you pack, or ask whoever runs the deployment to pack
on the command line with it as a root, in the form the warning gives:

```
app-package pack … --roots entity:document,entity_view:relationship.document_relation/pending,entity_metric:relationship.document_relation/live
```

## What Pack refuses

Pack refuses these, and gives no draft until they are changed:

| Refused | Do this |
|---|---|
| a retired relationship, or anything over its links (`not_packable`) | a retired relationship cannot be made active again: take it out of the step, the agent's list or the roots, and take out what is over its links, or build them on a new relationship. When you pack an installed app again, the views and metrics over a relationship that an admin removed are left out, and nothing says so |
| anything over the links of another app's relationship, also of an app that yours requires (`not_packable`) | take it out |
| a stats block over links (`not_packable`) | remove the block |
| a record's or a person's id as a value in a view's filter, a quick filter or a figure's filter, on an entity's view too (`not_packable`) | filter by a value that means the same in every organization, such as a status or the current user |
| a relationship whose key a package cannot carry: anything but lower-case letters, digits and single underscores, starting with a letter, at most 40 characters (`key_unmintable`) | the key never changes, so make a new relationship |
