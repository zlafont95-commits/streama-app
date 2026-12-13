-- Legacy roaming defaults did not prove explicit consent. Normalize existing rows
-- after 0013 changes the schema default, so all companions begin opted out.
UPDATE `user_companions` SET `roamingEnabled` = FALSE;
