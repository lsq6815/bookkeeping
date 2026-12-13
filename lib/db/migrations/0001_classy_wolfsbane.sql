CREATE TABLE `categories` (
	`id` text NOT NULL,
	`type` text NOT NULL,
	`label` text NOT NULL,
	`emoji` text NOT NULL,
	`tint` text DEFAULT 'cream' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`is_system` integer DEFAULT false NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	PRIMARY KEY(`type`, `id`)
);
--> statement-breakpoint
INSERT INTO `categories` (`id`, `type`, `label`, `emoji`, `tint`, `sort_order`, `is_system`) VALUES
	('food', 'expense', '餐饮', '🍜', 'peach', 100, false),
	('transport', 'expense', '交通', '🚌', 'butter', 200, false),
	('shopping', 'expense', '购物', '🛍️', 'berry', 300, false),
	('housing', 'expense', '居住', '🏠', 'cream', 400, false),
	('entertainment', 'expense', '娱乐', '🎮', 'mint', 500, false),
	('medical', 'expense', '医疗', '💊', 'berry', 600, false),
	('other', 'expense', '其他', '📦', 'cream', 700, false),
	('salary', 'income', '工资', '💰', 'butter', 100, false),
	('bonus', 'income', '奖金', '🎁', 'peach', 200, false),
	('investment', 'income', '理财', '📈', 'mint', 300, false),
	('other', 'income', '其他', '💵', 'cream', 400, false),
	('uncategorized', 'expense', '未分类', '📝', 'cream', 9999, true),
	('uncategorized', 'income', '未分类', '📝', 'cream', 9999, true);

