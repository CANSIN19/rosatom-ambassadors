<script lang='ts'>
</script>

<svelte:head>
	<title>Settings - Admin</title>
</svelte:head>

<div class='space-y-6'>
	<!-- Header -->
	<div class='flex items-center justify-between'>
		<div>
			<h1 class='text-2xl font-bold text-base-content'>Settings</h1>
			<p class='text-base-content/70'>Manage site configuration</p>
		</div>
	</div>

	<!-- Admin Info -->
	<div class='card bg-base-100 shadow-sm'>
		<div class='card-body'>
			<h2 class='card-title'>Admin Information</h2>
			<div class='mt-4 space-y-2 text-sm'>
				<p class='text-base-content/50'>
					Admin credentials are managed via environment variables (<code>ADMIN_EMAIL</code>,
					<code>ADMIN_PASSWORD</code>). To change your password, visit the
					<a href='/admin/profile' class='link link-primary'>Profile</a> page.
				</p>
			</div>
		</div>
	</div>
</div>
